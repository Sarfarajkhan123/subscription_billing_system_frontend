import {
  HttpErrorResponse,
  HttpEvent,
  HttpInterceptorFn,
  HttpResponse,
} from '@angular/common/http';
import { Observable, delay, of, throwError } from 'rxjs';
import {
  CreateTicketRequest,
  CustomerRequest,
  CustomerResponse,
  Discount,
  DiscountWriteRequest,
  EmployeeRequest,
  PaymentMethod,
  PaymentRequest,
  PaymentResponse,
  PlanWriteRequest,
  SaasService,
  ServiceWriteRequest,
  SubscribeRequest,
  SubscriptionPlan,
  SubscriptionResponse,
  UpdateUserStatusRequest,
  UserResponse,
} from '@subscript-frontend/core';
import {
  discountFromRequest,
  employeeFromRequest,
  MOCK_AUDIT_LOGS,
  MOCK_DISCOUNTS,
  MOCK_TICKETS,
  ticketFromRequest,
  MOCK_CUSTOMER,
  MOCK_INVOICES,
  MOCK_PAYMENTS,
  MOCK_PAYMENT_METHODS,
  MOCK_PLANS,
  MOCK_SERVICES,
  MOCK_SUBSCRIPTIONS,
  MOCK_USERS,
  mockTrialStatus,
  mockUsage,
  paymentFromRequest,
  subscriptionFromPlan,
} from './mock-data';

/** Network-ish delay so loading states are visible. */
const LATENCY_MS = 400;

/** Session-scoped mutable copies so writes persist while the app is open. */
let customer: CustomerResponse = { ...MOCK_CUSTOMER };
let subscriptions: SubscriptionResponse[] = MOCK_SUBSCRIPTIONS.map((s) => ({ ...s }));
let nextSubscriptionId = 9100;
let payments: PaymentResponse[] = MOCK_PAYMENTS.map((p) => ({ ...p }));
let nextPaymentId = 8100;
let methods: PaymentMethod[] = MOCK_PAYMENT_METHODS.map((m) => ({ ...m }));
let users: UserResponse[] = MOCK_USERS.map((u) => ({ ...u }));
let nextUserId = 1100;
let tickets = MOCK_TICKETS.map((t) => ({ ...t }));
let nextTicketId = 4100;
let services: SaasService[] = MOCK_SERVICES.map((s) => ({ ...s }));
let nextServiceId = 100;
let plans: SubscriptionPlan[] = MOCK_PLANS.map((p) => ({ ...p }));
let nextPlanId = 300;
let discounts: Discount[] = MOCK_DISCOUNTS.map((d) => ({ ...d }));
let nextDiscountId = 2100;

function ok<T>(body: T): Observable<HttpEvent<T>> {
  return of(new HttpResponse({ status: 200, body })).pipe(delay(LATENCY_MS));
}

/** Emit a mock HTTP error (e.g. 404 for an invalid coupon). */
function err(status: number, message: string, url: string): Observable<never> {
  return throwError(
    () => new HttpErrorResponse({ status, statusText: message, error: message, url }),
  );
}

/**
 * Dev-only mock backend. Answers known endpoints with DTO-shaped data so the
 * app is fully clickable with no server. Registered only when
 * environment.useMocks is true; unknown requests fall through to the real HTTP.
 *
 * As features are built, add their endpoints here with responses that match the
 * corresponding Response DTO exactly.
 */
export const mockBackendInterceptor: HttpInterceptorFn = (req, next) => {
  const path = req.url.replace(/^.*\/api/, ''); // -> "/customers/me"
  const route = `${req.method} ${path}`;

  // MODULES INTEGRATED WITH THE REAL SPRING BOOT BACKEND (:8083).
  // Requests under these path prefixes bypass the mock and hit the real API.
  // Add a prefix here as each module is connected; remove it to restore mocks.
  const LIVE_API_PREFIXES = [
    '/auth',
    '/services',
    '/plans',
    '/admin/users',
    '/customers/me',
    '/subscriptions',
    '/discounts',
    '/usage',
    '/invoices',
    '/dashboard',
    '/payments',
    '/support',
    '/reports',
  ];
  if (LIVE_API_PREFIXES.some((p) => path === p || path.startsWith(p + '/'))) {
    return next(req);
  }

  switch (true) {
    case route === 'GET /customers/me':
      return ok(customer);

    case route === 'GET /services':
      return ok(services);

    case route === 'POST /services': {
      const body = req.body as ServiceWriteRequest;
      const created: SaasService = {
        serviceId: nextServiceId++,
        name: body.name,
        description: body.description,
        category: body.category,
        isActive: body.isActive,
        createdAt: '2026-07-12T10:00:00',
      };
      services = [created, ...services];
      return ok(created);
    }

    case /^GET \/services\/\d+$/.test(route): {
      const id = Number(path.split('/').pop());
      const svc = services.find((s) => s.serviceId === id);
      return svc ? ok(svc) : next(req);
    }

    case /^PUT \/services\/\d+$/.test(route): {
      const id = Number(path.split('/').pop());
      const body = req.body as ServiceWriteRequest;
      const existing = services.find((s) => s.serviceId === id);
      if (!existing) {
        return next(req);
      }
      const updated: SaasService = {
        ...existing,
        name: body.name,
        description: body.description,
        category: body.category,
        isActive: body.isActive,
      };
      services = services.map((s) => (s.serviceId === id ? updated : s));
      return ok(updated);
    }

    case /^DELETE \/services\/\d+$/.test(route): {
      const id = Number(path.split('/').pop());
      services = services.filter((s) => s.serviceId !== id);
      return ok('Service deleted');
    }

    case route === 'GET /plans':
      return ok(plans);

    case /^POST \/plans\/service\/\d+$/.test(route): {
      const serviceId = Number(path.split('/').pop());
      const svc = services.find((s) => s.serviceId === serviceId);
      const body = req.body as PlanWriteRequest;
      if (!svc) {
        return next(req);
      }
      const created: SubscriptionPlan = {
        planId: nextPlanId++,
        service: svc,
        planName: body.planName,
        planTier: body.planTier,
        pricingType: body.pricingType,
        basePrice: body.basePrice,
        billingCycle: body.billingCycle,
        usageLimit: body.usageLimit,
        trialDays: body.trialDays,
        features: body.features,
        isActive: body.isActive,
        createdAt: '2026-07-12T10:00:00',
      };
      plans = [created, ...plans];
      return ok(created);
    }

    case /^GET \/plans\/service\/\d+$/.test(route): {
      const serviceId = Number(path.split('/').pop());
      return ok(plans.filter((p) => p.service.serviceId === serviceId));
    }

    case /^PUT \/plans\/\d+$/.test(route): {
      const id = Number(path.split('/').pop());
      const body = req.body as PlanWriteRequest;
      const existing = plans.find((p) => p.planId === id);
      if (!existing) {
        return next(req);
      }
      // Backend updatePlan only mutates these fields (planTier/pricingType/trialDays unchanged).
      const updated: SubscriptionPlan = {
        ...existing,
        planName: body.planName,
        basePrice: body.basePrice,
        usageLimit: body.usageLimit,
        features: body.features,
        isActive: body.isActive,
        billingCycle: body.billingCycle,
      };
      plans = plans.map((p) => (p.planId === id ? updated : p));
      return ok(updated);
    }

    case /^DELETE \/plans\/\d+$/.test(route): {
      const id = Number(path.split('/').pop());
      plans = plans.filter((p) => p.planId !== id);
      return ok('Plan deleted');
    }

    case route === 'PUT /customers/me': {
      const body = req.body as CustomerRequest;
      customer = {
        ...customer,
        companyName: body.companyName,
        contactPerson: body.contactPerson,
        email: body.email,
        phone: body.phone,
        address: body.address,
      };
      return ok(customer);
    }

    // ── Subscriptions ────────────────────────────────────────────────────
    case /^GET \/subscriptions\/customer\/\d+$/.test(route): {
      const customerId = Number(path.split('/').pop());
      return ok(subscriptions.filter((s) => s.customerId === customerId));
    }

    case route === 'POST /subscriptions': {
      const { planId } = req.body as SubscribeRequest;
      const plan = MOCK_PLANS.find((p) => p.planId === planId);
      if (!plan) {
        return next(req);
      }
      const created = subscriptionFromPlan(plan, customer.customerId, nextSubscriptionId++);
      subscriptions = [created, ...subscriptions];
      return ok(created);
    }

    case /^PUT \/subscriptions\/\d+\/cancel$/.test(route): {
      const id = Number(path.split('/')[2]);
      subscriptions = subscriptions.map((s) =>
        s.subscriptionId === id ? { ...s, status: 'cancelled' } : s,
      );
      const updated = subscriptions.find((s) => s.subscriptionId === id);
      return updated ? ok(updated) : next(req);
    }

    case /^PUT \/subscriptions\/\d+\/upgrade$/.test(route): {
      const id = Number(path.split('/')[2]);
      const newPlanId = Number(req.params.get('newPlanId'));
      const plan = MOCK_PLANS.find((p) => p.planId === newPlanId);
      const existing = subscriptions.find((s) => s.subscriptionId === id);
      if (!plan || !existing) {
        return next(req);
      }
      const upgraded: SubscriptionResponse = {
        ...existing,
        planId: plan.planId,
        planName: plan.planName,
        basePrice: plan.basePrice ?? 0,
        billingCycle: plan.billingCycle,
      };
      subscriptions = subscriptions.map((s) => (s.subscriptionId === id ? upgraded : s));
      return ok(upgraded);
    }

    case /^GET \/subscriptions\/\d+\/trial-status$/.test(route): {
      const id = Number(path.split('/')[2]);
      return ok(mockTrialStatus(id));
    }

    // ── Invoices ─────────────────────────────────────────────────────────
    case /^GET \/invoices\/customer\/\d+$/.test(route): {
      const customerId = Number(path.split('/').pop());
      return ok(MOCK_INVOICES.filter((i) => i.customerId === customerId));
    }

    case /^GET \/invoices\/\d+$/.test(route): {
      const id = Number(path.split('/').pop());
      const inv = MOCK_INVOICES.find((i) => i.invoiceId === id);
      return inv ? ok(inv) : next(req);
    }

    // ── Usage ────────────────────────────────────────────────────────────
    case /^GET \/usage\/subscription\/\d+$/.test(route): {
      const subscriptionId = Number(path.split('/').pop());
      return ok(mockUsage(subscriptionId));
    }

    // ── Support tickets (/tickets) ───────────────────────────────────────
    case /^GET \/tickets\/customer\/\d+$/.test(route):
      return ok(tickets);

    case route === 'POST /tickets': {
      const created = ticketFromRequest(req.body as CreateTicketRequest, nextTicketId++);
      tickets = [created, ...tickets];
      return ok(created);
    }

    case /^PUT \/tickets\/\d+\/resolve$/.test(route): {
      const id = Number(path.split('/')[2]);
      tickets = tickets.map((t) =>
        t.ticketId === id
          ? { ...t, status: 'RESOLVED', updatedAt: '2026-07-12T12:00:00' }
          : t,
      );
      const updated = tickets.find((t) => t.ticketId === id);
      return updated ? ok(updated) : next(req);
    }

    case /^PUT \/tickets\/\d+\/close$/.test(route): {
      const id = Number(path.split('/')[2]);
      tickets = tickets.map((t) =>
        t.ticketId === id ? { ...t, status: 'CLOSED', updatedAt: '2026-07-12T12:00:00' } : t,
      );
      const updated = tickets.find((t) => t.ticketId === id);
      return updated ? ok(updated) : next(req);
    }

    // ── Discounts ────────────────────────────────────────────────────────
    case route === 'GET /discounts':
      return ok(discounts);

    case route === 'POST /discounts': {
      const created = discountFromRequest(req.body as DiscountWriteRequest, nextDiscountId++);
      discounts = [created, ...discounts];
      return ok(created);
    }

    case /^GET \/discounts\/validate\/.+$/.test(route): {
      const code = decodeURIComponent(path.split('/').pop() ?? '');
      const found = discounts.find(
        (d) => d.couponCode.toLowerCase() === code.toLowerCase() && d.isActive,
      );
      return found ? ok(found) : err(404, 'Coupon not found or inactive', req.url);
    }

    case /^GET \/discounts\/\d+$/.test(route): {
      const id = Number(path.split('/').pop());
      const found = discounts.find((d) => d.discountId === id);
      return found ? ok(found) : next(req);
    }

    case /^PUT \/discounts\/\d+\/deactivate$/.test(route): {
      const id = Number(path.split('/')[2]);
      discounts = discounts.map((d) => (d.discountId === id ? { ...d, isActive: false } : d));
      const updated = discounts.find((d) => d.discountId === id);
      return updated ? ok(updated) : next(req);
    }

    case /^PUT \/discounts\/\d+$/.test(route): {
      const id = Number(path.split('/').pop());
      const body = req.body as DiscountWriteRequest;
      const existing = discounts.find((d) => d.discountId === id);
      if (!existing) {
        return next(req);
      }
      const updated: Discount = { ...existing, ...body };
      discounts = discounts.map((d) => (d.discountId === id ? updated : d));
      return ok(updated);
    }

    case /^DELETE \/discounts\/\d+$/.test(route): {
      const id = Number(path.split('/').pop());
      discounts = discounts.filter((d) => d.discountId !== id);
      return ok('Discount deleted');
    }

    // ── Audit logs ───────────────────────────────────────────────────────
    case route === 'GET /audit-logs':
      return ok(MOCK_AUDIT_LOGS);

    // ── Admin users / employees ──────────────────────────────────────────
    case route === 'GET /admin/users':
      return ok(users);

    case route === 'POST /admin/users': {
      const created = employeeFromRequest(req.body as EmployeeRequest, nextUserId++);
      users = [
        ...users,
        { ...created, message: '' },
      ];
      return ok(created);
    }

    case /^PUT \/admin\/users\/\d+\/status$/.test(route): {
      const id = Number(path.split('/')[3]);
      const { status } = req.body as UpdateUserStatusRequest;
      users = users.map((u) => (u.userId === id ? { ...u, status } : u));
      const updated = users.find((u) => u.userId === id);
      return updated ? ok(updated) : next(req);
    }

    case /^PUT \/admin\/users\/\d+\/reset-password$/.test(route):
      return ok({ message: 'Password reset' });

    // ── Payments ─────────────────────────────────────────────────────────
    case /^GET \/payments\/customer\/\d+$/.test(route):
      return ok(payments);

    case route === 'POST /payments': {
      const body = req.body as PaymentRequest;
      const invoice = MOCK_INVOICES.find((i) => i.invoiceId === body.invoiceId);
      const created = paymentFromRequest(
        body,
        nextPaymentId++,
        invoice?.invoiceNumber ?? '',
      );
      payments = [created, ...payments];
      // Mark the invoice as paid so it drops out of the "unpaid" list.
      if (invoice) {
        invoice.status = 'paid';
      }
      return ok(created);
    }

    // ── Payment methods (read + delete only; create/update pending DTO) ──
    case /^GET \/payment-methods\/customer\/\d+$/.test(route):
      return ok(methods);

    case /^DELETE \/payment-methods\/\d+$/.test(route): {
      const id = Number(path.split('/').pop());
      methods = methods.filter((m) => m.methodId !== id);
      return ok(null);
    }

    default:
      // Not mocked — let it hit the real backend (or fail if none).
      return next(req);
  }
};
