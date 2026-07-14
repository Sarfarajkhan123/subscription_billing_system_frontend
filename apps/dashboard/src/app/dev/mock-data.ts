import {
  AuditLog,
  CustomerResponse,
  Discount,
  DiscountWriteRequest,
  EmployeeRequest,
  EmployeeResponse,
  InvoiceResponse,
  LoginResponse,
  PaymentMethod,
  PaymentRequest,
  PaymentResponse,
  RegisterRequest,
  UsageDataResponse,
  RegisterResponse,
  SaasService,
  SubscriptionPlan,
  SubscriptionResponse,
  SupportTicket,
  CreateTicketRequest,
  TrialStatusResponse,
  UserRole,
  UserResponse,
  USER_ROLES,
} from '@subscript-frontend/core';

/**
 * Canned data for the dev mock backend. Every object matches its real
 * Response DTO exactly (field names + types). Used only when
 * environment.useMocks is true.
 */

/** Pick a role from the email local-part (e.g. "finance@x.io" -> finance). */
export function roleFromEmail(email: string): UserRole {
  const local = (email.split('@')[0] || '').toLowerCase();
  return (USER_ROLES as readonly string[]).includes(local)
    ? (local as UserRole)
    : 'customer';
}

/** Build a LoginResponse for the given credentials. */
export function mockLoginResponse(email: string): LoginResponse {
  const role = roleFromEmail(email);
  return {
    token: `mock.jwt.${role}.${Date.now()}`,
    email,
    firstName: role === 'it_admin' ? 'Ada' : role.charAt(0).toUpperCase() + role.slice(1),
    role,
  };
}

/** Build a RegisterResponse for a self-registration. */
export function mockRegisterResponse(req: RegisterRequest): RegisterResponse {
  return {
    message: 'Registration successful',
    userId: 1001,
    customerId: 5001,
    email: req.email,
    firstName: req.firstName,
    role: 'customer',
  };
}

/** GET /api/services */
export const MOCK_SERVICES: SaasService[] = [
  {
    serviceId: 1,
    name: 'CloudStore',
    description: 'Scalable object storage with global CDN delivery.',
    category: 'Storage',
    isActive: true,
    createdAt: '2025-09-01T10:00:00',
  },
  {
    serviceId: 2,
    name: 'MailFlow',
    description: 'Transactional email and campaign delivery at scale.',
    category: 'Communication',
    isActive: true,
    createdAt: '2025-09-14T14:30:00',
  },
  {
    serviceId: 3,
    name: 'InsightIQ',
    description: 'Product analytics and dashboards for growth teams.',
    category: 'Analytics',
    isActive: false,
    createdAt: '2025-10-02T09:15:00',
  },
];

/** GET /api/plans (each nests its full SaasService, as the backend serializes). */
export const MOCK_PLANS: SubscriptionPlan[] = [
  {
    planId: 101,
    service: MOCK_SERVICES[0],
    planName: 'CloudStore Basic',
    planTier: 'basic',
    pricingType: 'fixed',
    basePrice: 9,
    billingCycle: 'monthly',
    usageLimit: 100,
    trialDays: 14,
    features: '100 GB storage\n1 region\nEmail support',
    isActive: true,
    createdAt: '2025-09-01T10:05:00',
  },
  {
    planId: 102,
    service: MOCK_SERVICES[0],
    planName: 'CloudStore Pro',
    planTier: 'pro',
    pricingType: 'fixed',
    basePrice: 29,
    billingCycle: 'monthly',
    usageLimit: 1000,
    trialDays: 14,
    features: '1 TB storage\nMulti-region\nPriority support\nCustom domains',
    isActive: true,
    createdAt: '2025-09-01T10:06:00',
  },
  {
    planId: 103,
    service: MOCK_SERVICES[0],
    planName: 'CloudStore Enterprise',
    planTier: 'enterprise',
    pricingType: 'usage_based',
    basePrice: null,
    billingCycle: 'annual',
    usageLimit: null,
    trialDays: 0,
    features: 'Unlimited storage\nDedicated support\nSLA 99.99%',
    isActive: true,
    createdAt: '2025-09-01T10:07:00',
  },
  {
    planId: 201,
    service: MOCK_SERVICES[1],
    planName: 'MailFlow Starter',
    planTier: 'basic',
    pricingType: 'fixed',
    basePrice: 5,
    billingCycle: 'monthly',
    usageLimit: 10000,
    trialDays: 7,
    features: '10k emails/mo\nBasic templates',
    isActive: true,
    createdAt: '2025-09-14T14:35:00',
  },
  {
    planId: 202,
    service: MOCK_SERVICES[1],
    planName: 'MailFlow Growth',
    planTier: 'pro',
    pricingType: 'fixed',
    basePrice: 19,
    billingCycle: 'monthly',
    usageLimit: 100000,
    trialDays: 7,
    features: '100k emails/mo\nAdvanced templates\nAnalytics',
    isActive: true,
    createdAt: '2025-09-14T14:36:00',
  },
];

/** GET /api/subscriptions/customer/{id} — seed list (mutated in the interceptor). */
export const MOCK_SUBSCRIPTIONS: SubscriptionResponse[] = [
  {
    subscriptionId: 9001,
    customerId: 5001,
    serviceId: 1,
    planId: 102,
    serviceName: 'CloudStore',
    planName: 'CloudStore Pro',
    basePrice: 29,
    billingCycle: 'monthly',
    status: 'active',
    startDate: '2026-01-15',
    trialEndDate: '2026-01-29',
    renewalDate: '2026-08-15',
    apiKey: 'sk_live_9f2a7c1e4b8d40a1b6c3e5f7089d2a4c',
  },
  {
    subscriptionId: 9002,
    customerId: 5001,
    serviceId: 2,
    planId: 201,
    serviceName: 'MailFlow',
    planName: 'MailFlow Starter',
    basePrice: 5,
    billingCycle: 'monthly',
    status: 'trial',
    startDate: '2026-07-05',
    trialEndDate: '2026-07-19',
    renewalDate: '2026-08-05',
    apiKey: 'demo_stripe_key',
  },
];

/** Build a SubscriptionResponse from a plan (used by POST subscribe / upgrade). */
export function subscriptionFromPlan(
  plan: SubscriptionPlan,
  customerId: number,
  subscriptionId: number,
): SubscriptionResponse {
  const isTrial = plan.trialDays > 0;
  return {
    subscriptionId,
    customerId,
    serviceId: plan.service.serviceId,
    planId: plan.planId,
    serviceName: plan.service.name,
    planName: plan.planName,
    basePrice: plan.basePrice ?? 0,
    billingCycle: plan.billingCycle,
    status: isTrial ? 'trial' : 'active',
    startDate: '2026-07-12',
    trialEndDate: isTrial ? '2026-07-26' : '2026-07-12',
    renewalDate: '2026-08-12',
    apiKey: 'sk_live_' + subscriptionId.toString(16).padStart(32, '0'),
  };
}

/** GET /api/subscriptions/{id}/trial-status */
export function mockTrialStatus(subscriptionId: number): TrialStatusResponse {
  return {
    subscriptionId,
    status: 'trial',
    trialEndDate: '2026-07-26',
    daysRemaining: 14,
    isTrialActive: true,
    meterUsage: [
      {
        meterId: 1,
        meterName: 'API Calls',
        unit: 'calls',
        usageConsumed: 3200,
        freeUnits: 1000,
        maxLimit: 10000,
      },
      {
        meterId: 2,
        meterName: 'Storage',
        unit: 'GB',
        usageConsumed: 42,
        freeUnits: 10,
        maxLimit: 100,
      },
    ],
  };
}

/** GET /api/invoices/customer/{id} and /api/invoices/{id} */
export const MOCK_INVOICES: InvoiceResponse[] = [
  {
    invoiceId: 7001,
    invoiceNumber: 'INV-2026-0007',
    customerId: 5001,
    subscriptionId: 9001,
    baseAmount: 29,
    discountAmount: 0,
    taxAmount: 2.9,
    totalAmount: 31.9,
    status: 'pending',
    periodStart: '2026-07-15',
    periodEnd: '2026-08-15',
    dueDate: '2026-07-30',
    issuedAt: '2026-07-15T09:00:00',
  },
  {
    invoiceId: 7000,
    invoiceNumber: 'INV-2026-0006',
    customerId: 5001,
    subscriptionId: 9001,
    baseAmount: 29,
    discountAmount: 5,
    taxAmount: 2.4,
    totalAmount: 26.4,
    status: 'paid',
    periodStart: '2026-06-15',
    periodEnd: '2026-07-15',
    dueDate: '2026-06-30',
    issuedAt: '2026-06-15T09:00:00',
  },
  {
    invoiceId: 6999,
    invoiceNumber: 'INV-2026-0005',
    customerId: 5001,
    subscriptionId: 9001,
    baseAmount: 29,
    discountAmount: 0,
    taxAmount: 2.9,
    totalAmount: 31.9,
    status: 'overdue',
    periodStart: '2026-05-15',
    periodEnd: '2026-06-15',
    dueDate: '2026-05-30',
    issuedAt: '2026-05-15T09:00:00',
  },
];

/** GET /api/payments/customer/{id} — seed history (mutated in the interceptor). */
export const MOCK_PAYMENTS: PaymentResponse[] = [
  {
    paymentId: 8000,
    invoiceId: 7000,
    invoiceNumber: 'INV-2026-0006',
    transactionId: 'txn_5f3a9c2e7b',
    amount: 26.4,
    paymentMethod: 'Credit Card',
    status: 'completed',
    paidAt: '2026-06-20T11:30:00',
  },
];

/** POST /api/payments — build a PaymentResponse from the request. */
export function paymentFromRequest(
  req: PaymentRequest,
  paymentId: number,
  invoiceNumber: string,
): PaymentResponse {
  return {
    paymentId,
    invoiceId: req.invoiceId,
    invoiceNumber,
    transactionId: 'txn_' + paymentId.toString(16),
    amount: req.amount,
    paymentMethod: req.paymentMethod,
    status: 'completed',
    paidAt: '2026-07-12T10:00:00',
  };
}

/** GET /api/payment-methods/customer/{id} (mutated in the interceptor). */
export const MOCK_PAYMENT_METHODS: PaymentMethod[] = [
  {
    methodId: 3001,
    paymentType: 'credit_card',
    cardLastFour: '4242',
    cardBrand: 'Visa',
    upiId: null,
    isDefault: true,
    createdAt: '2026-02-10T08:00:00',
  },
  {
    methodId: 3002,
    paymentType: 'upi',
    cardLastFour: null,
    cardBrand: null,
    upiId: 'jordan@okbank',
    isDefault: false,
    createdAt: '2026-03-01T08:00:00',
  },
];

/** GET /api/usage/subscription/{id} — a small time series per subscription. */
export function mockUsage(subscriptionId: number): UsageDataResponse[] {
  const days = ['07-06', '07-07', '07-08', '07-09', '07-10', '07-11', '07-12'];
  const base = subscriptionId === 9001 ? 1200 : 400;
  return days.map((d, i) => ({
    usageId: subscriptionId * 100 + i,
    subscriptionId,
    meterId: 1,
    apiCalls: base + i * 350 + (i % 2 === 0 ? 120 : 0),
    activeUsers: 20 + i * 3,
    storageGb: 12 + i * 1.5,
    overageCharge: i >= 5 ? (i - 4) * 2.5 : 0,
    recordedAt: `2026-${d}T23:59:00`,
  }));
}

/** GET /api/tickets/customer/{id} (mutated in the interceptor). */
const TICKET_CUSTOMER = { customerId: 5001, companyName: 'Acme Innovations Ltd.', contactPerson: 'Jordan Rivera', email: 'jordan@acme.io' };
const TICKET_AGENT = { userId: 1003, firstName: 'Sam', lastName: 'Support', email: 'support@demo.io', role: 'support' as const };
export const MOCK_TICKETS: SupportTicket[] = [
  {
    ticketId: 4001, ticketNumber: 'TKT-2026-0041', customer: TICKET_CUSTOMER,
    subject: 'Invoice amount looks incorrect', description: 'My latest invoice seems higher than my plan price.',
    category: 'billing', priority: 'high', status: 'open', assignedTo: null,
    createdAt: '2026-07-11T10:12:00', resolvedAt: null,
  },
  {
    ticketId: 4002, ticketNumber: 'TKT-2026-0038', customer: TICKET_CUSTOMER,
    subject: 'How do I upgrade my plan?', description: 'I want to move from Basic to Pro.',
    category: 'subscription', priority: 'medium', status: 'in_progress', assignedTo: TICKET_AGENT,
    createdAt: '2026-07-08T14:30:00', resolvedAt: null,
  },
  {
    ticketId: 4003, ticketNumber: 'TKT-2026-0031', customer: TICKET_CUSTOMER,
    subject: 'API key not working', description: 'Getting 401 with my new key.',
    category: 'technical', priority: 'urgent', status: 'resolved', assignedTo: TICKET_AGENT,
    createdAt: '2026-07-02T09:05:00', resolvedAt: '2026-07-03T11:00:00',
  },
];

/** POST /api/tickets — build a SupportTicket from the create request. */
export function ticketFromRequest(req: CreateTicketRequest, ticketId: number): SupportTicket {
  return {
    ticketId,
    ticketNumber: 'TKT-2026-' + String(ticketId).padStart(4, '0'),
    customer: TICKET_CUSTOMER,
    subject: req.subject,
    description: req.description,
    category: req.category,
    priority: req.priority,
    status: 'open',
    assignedTo: null,
    createdAt: '2026-07-12T10:00:00',
    resolvedAt: null,
  };
}

/** GET /api/admin/users (mutated in the interceptor). */
export const MOCK_USERS: UserResponse[] = [
  { userId: 1001, firstName: 'Ada', lastName: 'Admin', email: 'it_admin@demo.io', phone: '+1 555 100 1001', role: 'it_admin', status: 'active', message: '' },
  { userId: 1002, firstName: 'Fiona', lastName: 'Finance', email: 'finance@demo.io', phone: '+1 555 100 1002', role: 'finance', status: 'active', message: '' },
  { userId: 1003, firstName: 'Sam', lastName: 'Support', email: 'support@demo.io', phone: '+1 555 100 1003', role: 'support', status: 'active', message: '' },
  { userId: 1004, firstName: 'Priya', lastName: 'Product', email: 'product@demo.io', phone: '+1 555 100 1004', role: 'product', status: 'suspended', message: '' },
];

/** POST /api/admin/users — build an EmployeeResponse from the request. */
export function employeeFromRequest(req: EmployeeRequest, userId: number): EmployeeResponse {
  return {
    userId,
    firstName: req.firstName,
    lastName: req.lastName,
    email: req.email,
    phone: req.phone,
    role: req.role,
    status: 'active',
    message: 'Employee created',
  };
}

/** GET /api/discounts (mutated in the interceptor). */
export const MOCK_DISCOUNTS: Discount[] = [
  { discountId: 2001, couponCode: 'WELCOME20', discountType: 'percentage', discountValue: 20, maxUses: 500, currentUses: 132, startDate: '2026-01-01', endDate: '2026-12-31', isActive: true, createdAt: '2025-12-15T09:00:00' },
  { discountId: 2002, couponCode: 'SAVE10', discountType: 'fixed_amount', discountValue: 10, maxUses: null, currentUses: 47, startDate: '2026-06-01', endDate: '2026-09-30', isActive: true, createdAt: '2026-05-20T09:00:00' },
  { discountId: 2003, couponCode: 'SPRING25', discountType: 'percentage', discountValue: 25, maxUses: 200, currentUses: 200, startDate: '2026-03-01', endDate: '2026-05-31', isActive: false, createdAt: '2026-02-10T09:00:00' },
];

/** POST /api/discounts — build a Discount from the write request. */
export function discountFromRequest(req: DiscountWriteRequest, discountId: number): Discount {
  return {
    discountId,
    couponCode: req.couponCode,
    discountType: req.discountType,
    discountValue: req.discountValue,
    maxUses: req.maxUses,
    currentUses: 0,
    startDate: req.startDate,
    endDate: req.endDate,
    isActive: req.isActive,
    createdAt: '2026-07-12T10:00:00',
  };
}

/** GET /api/audit-logs — newest first. */
const AUDIT_USER = { userId: 1001, firstName: 'Ada', lastName: 'Admin', email: 'it_admin@demo.io', role: 'it_admin' as const };
export const MOCK_AUDIT_LOGS: AuditLog[] = [
  { logId: 5010, user: AUDIT_USER, action: 'SUBSCRIPTION_CREATED', entityType: 'SUBSCRIPTION', entityId: 9001, description: 'Subscription created successfully.', ipAddress: '10.0.0.5', createdAt: '2026-07-12T09:41:00' },
  { logId: 5009, user: AUDIT_USER, action: 'PAYMENT_RECEIVED', entityType: 'PAYMENT', entityId: 8000, description: 'Payment of $26.40 received.', ipAddress: '10.0.0.5', createdAt: '2026-07-11T16:20:00' },
  { logId: 5008, user: AUDIT_USER, action: 'TRIAL_STARTED', entityType: 'SUBSCRIPTION', entityId: 9002, description: 'Trial started for plan: MailFlow Starter', ipAddress: '10.0.0.9', createdAt: '2026-07-10T11:05:00' },
  { logId: 5007, user: AUDIT_USER, action: 'USER_STATUS_CHANGED', entityType: 'USER', entityId: 1002, description: 'User status changed to active.', ipAddress: '10.0.0.9', createdAt: '2026-07-09T08:50:00' },
  { logId: 5006, user: AUDIT_USER, action: 'INVOICE_GENERATED', entityType: 'INVOICE', entityId: 7001, description: 'Invoice INV-2026-0007 generated.', ipAddress: '10.0.0.5', createdAt: '2026-07-08T09:00:00' },
  { logId: 5005, user: AUDIT_USER, action: 'PLAN_UPDATED', entityType: 'PLAN', entityId: 102, description: 'Plan CloudStore Pro price updated.', ipAddress: '10.0.0.3', createdAt: '2026-07-07T14:32:00' },
];

/** GET /api/customers/me */
export const MOCK_CUSTOMER: CustomerResponse = {
  customerId: 5001,
  userId: 1001,
  companyName: 'Acme Innovations Ltd.',
  contactPerson: 'Jordan Rivera',
  email: 'jordan@acme.io',
  phone: '+1 555 018 2244',
  address: '221B Market Street, San Francisco, CA 94103',
  status: 'ACTIVE',
  createdAt: '2025-11-02T09:24:00',
};
