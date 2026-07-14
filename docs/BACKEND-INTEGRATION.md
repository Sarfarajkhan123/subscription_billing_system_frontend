# Backend Integration Guide (Parts 4 & 10)

Everything you need to connect this frontend to your Spring Boot backend.

---

## 1. Environment configuration (Part 4 — Environment)

### Which files exist
> ⚠️ This project uses the **classic two‑file** environment setup, **not**
> `environment.development.ts` / `environment.production.ts`.

| File | Purpose |
|------|---------|
| `apps/dashboard/src/environments/environment.ts` | **Development** config (the default). |
| `apps/dashboard/src/environments/environment.prod.ts` | **Production** config, swapped in for prod builds via `fileReplacements` in `apps/dashboard/project.json`. |
| `libs/core/src/lib/config/app-environment.ts` | The `AppEnvironment` **interface** + the `APP_ENVIRONMENT` injection token. |

`environment.ts` today:
```ts
export const environment: AppEnvironment = {
  production: false,
  apiUrl: 'http://localhost:8083/api',   // <-- change this
  useMocks: true,                         // <-- set to false to hit the backend
};
```

### API URL — where it lives and how to change it
- The base URL is **defined only in `environment.ts`** (and `environment.prod.ts`).
- It is **never hardcoded** anywhere else. Services read it through a DI token:
  - `app.config.ts` does `{ provide: APP_ENVIRONMENT, useValue: environment }`.
  - Every service does `inject(APP_ENVIRONMENT).apiUrl` and builds e.g. `${apiUrl}/customers`.
- **To change it:** edit `apiUrl` in `environment.ts` (dev) and `environment.prod.ts` (prod).
  - Same machine: `http://localhost:8083/api`.
  - Backend on another laptop: `http://<backend-laptop-LAN-IP>:8083/api` (and enable CORS for `http://<your-ip>:4200`).

### Mock mode — `useMocks`
| Question | Answer |
|----------|--------|
| **What it does** | When `true`, an HTTP interceptor answers known endpoints with **DTO‑shaped fake data** so the app runs with **no backend**. |
| **How it works** | `app.config.ts` conditionally registers `mockBackendInterceptor` (in `apps/dashboard/src/app/dev/mock-backend.interceptor.ts`). It matches `METHOD /path` and returns canned data from `apps/dashboard/src/app/dev/mock-data.ts`. **Unmatched requests fall through** to the real HTTP client. |
| **When to turn it off** | As soon as your Spring Boot backend is running and reachable. |
| **File to edit** | `apps/dashboard/src/environments/environment.ts` → `useMocks: false`. (Prod already has `useMocks: false`.) |

---

## 2. Authentication (Part 4 — Authentication)

```
LoginComponent (feature-auth/login)
   │  submits { email, password }
   ▼
AuthService.login()                         libs/core/src/lib/services/auth.service.ts
   │  POST {apiUrl}/auth/login
   ▼
jwtInterceptor (no token yet, passes through) libs/core/src/lib/interceptors/jwt.interceptor.ts
   ▼
Backend  ->  LoginResponse { token, email, firstName, role }
   │
   ▼
AuthStore.setSession(res)                    libs/core/src/lib/auth/auth.store.ts
   │  writes to localStorage key "subscript.auth"
   │  updates signals: token, currentUser, role, isAuthenticated
   ▼
Router redirect to returnUrl || /dashboard
```

**Files involved & responsibilities**

| Concern | File | What it does |
|--------|------|--------------|
| Login flow | `libs/features/auth/src/lib/login/login.ts` | Typed reactive form → `AuthService.login()` → redirect. |
| Register | `libs/features/auth/src/lib/register/register.ts` | Customer self‑registration (no role selector). |
| HTTP + session write | `libs/core/.../services/auth.service.ts` | `login()`, `register()`, `logout()`. |
| JWT + user state | `libs/core/.../auth/auth.store.ts` | Signals + `localStorage` (`subscript.auth`). Survives refresh (hydrates on construct). |
| Attach token | `libs/core/.../interceptors/jwt.interceptor.ts` | Adds `Authorization: Bearer <token>` to every request when a token exists. |
| Block unauthenticated | `libs/core/.../guards/auth.guard.ts` | Redirects to `/login?returnUrl=…`. |
| Block wrong role | `libs/core/.../guards/role.guard.ts` | `roleGuard('finance','it_admin')` → redirects to `/dashboard` if the role isn't allowed. |
| Logout | `auth.service.ts` `logout()` | `AuthStore.clear()` (removes localStorage) → navigate to `/login`. |

**JWT storage:** browser `localStorage`, key **`subscript.auth`**, value `{ token, user:{ email, firstName, role } }`.

---

## 3. API contract — every endpoint the frontend calls (Part 10‑A)

> Auth = "JWT required?" All except login/register require `Authorization: Bearer`.
> Role = frontend `roleGuard` on that page (backend should enforce the same with `@PreAuthorize`).

| Feature | Angular Service | Method | Endpoint | Request body | Response / Model file | Auth | Role |
|---------|-----------------|--------|----------|--------------|-----------------------|------|------|
| Login | `AuthService.login` | POST | `/api/auth/login` | `LoginRequest {email,password}` | `LoginResponse` → `auth.model.ts` | No | — |
| Register | `AuthService.register` | POST | `/api/auth/register` | `RegisterRequest` | `RegisterResponse` → `auth.model.ts` | No | — |
| Profile — load | `CustomerService.loadMe` | GET | `/api/customers/me` | — | `CustomerResponse` → `customer.model.ts` | Yes | all |
| Profile — update | `CustomerService.updateMe` | PUT | `/api/customers/me` | `CustomerRequest` | `CustomerResponse` | Yes | customer |
| Services — list | `ServiceCatalogService.loadServices` | GET | `/api/services` | — | `SaasService[]` → `service-catalog.model.ts` | Yes | product, it_admin |
| Services — one | `ServiceCatalogService.getService` | GET | `/api/services/{id}` | — | `SaasService` | Yes | product, it_admin |
| Services — create | `ServiceCatalogService.create` | POST | `/api/services` | `SaasService` entity (`ServiceWriteRequest`) | `SaasService` | Yes | product, it_admin |
| Services — update | `ServiceCatalogService.update` | PUT | `/api/services/{id}` | `SaasService` entity | `SaasService` | Yes | product, it_admin |
| Services — delete | `ServiceCatalogService.remove` | DELETE | `/api/services/{id}` | — | `String` | Yes | product, it_admin |
| Plans — list | `SubscriptionPlanService.loadPlans` | GET | `/api/plans` | — | `SubscriptionPlan[]` → `service-catalog.model.ts` | Yes | product, it_admin |
| Plans — by service | `SubscriptionPlanService.getPlansByService` | GET | `/api/plans/service/{serviceId}` | — | `SubscriptionPlan[]` | Yes | product, it_admin |
| Plans — create | `SubscriptionPlanService.create` | POST | `/api/plans/service/{serviceId}` | `SubscriptionPlan` entity (`PlanWriteRequest`) | `SubscriptionPlan` | Yes | product, it_admin |
| Plans — update | `SubscriptionPlanService.update` | PUT | `/api/plans/{id}` | `SubscriptionPlan` entity | `SubscriptionPlan` | Yes | product, it_admin |
| Plans — delete | `SubscriptionPlanService.remove` | DELETE | `/api/plans/{id}` | — | `String` | Yes | product, it_admin |
| Discounts — list | `DiscountService.loadAll` | GET | `/api/discounts` | — | `Discount[]` → `discount.model.ts` | Yes | product, it_admin |
| Discounts — create | `DiscountService.create` | POST | `/api/discounts` | `Discount` entity (`DiscountWriteRequest`) | `Discount` | Yes | product, it_admin |
| Discounts — update | `DiscountService.update` | PUT | `/api/discounts/{id}` | `Discount` entity | `Discount` | Yes | product, it_admin |
| Discounts — deactivate | `DiscountService.deactivate` | PUT | `/api/discounts/{id}/deactivate` | — | `Discount` | Yes | product, it_admin |
| Discounts — delete | `DiscountService.remove` | DELETE | `/api/discounts/{id}` | — | `String` | Yes | product, it_admin |
| Coupon — validate | `DiscountService.validate` | GET | `/api/discounts/validate/{code}` | — | `Discount` (404 if invalid) | Yes | customer (in subscribe dialog) |
| Subscriptions — list | `SubscriptionService.loadByCustomer` | GET | `/api/subscriptions/customer/{customerId}` | — | `SubscriptionResponse[]` → `subscription.model.ts` | Yes | customer, support, it_admin |
| Subscribe | `SubscriptionService.subscribe` | POST | `/api/subscriptions` | `SubscribeRequest {planId,couponCode}` | `SubscriptionResponse` | Yes | customer, support, it_admin |
| Upgrade | `SubscriptionService.upgrade` | PUT | `/api/subscriptions/{id}/upgrade?newPlanId={n}` | — (query param) | `SubscriptionResponse` | Yes | customer, support, it_admin |
| Cancel | `SubscriptionService.cancel` | PUT | `/api/subscriptions/{id}/cancel` | — | `SubscriptionResponse` | Yes | customer, support, it_admin |
| Trial status | `SubscriptionService.getTrialStatus` | GET | `/api/subscriptions/{id}/trial-status` | — | `TrialStatusResponse` → `subscription.model.ts` | Yes | customer, support, it_admin |
| Usage | `UsageService.loadBySubscription` | GET | `/api/usage/subscription/{subscriptionId}` | — | `UsageDataResponse[]` → `usage.model.ts` | Yes | customer, product, it_admin |
| Invoices — list | `InvoiceService.loadByCustomer` | GET | `/api/invoices/customer/{customerId}` | — | `InvoiceResponse[]` → `invoice.model.ts` | Yes | customer, finance, support, it_admin |
| Invoices — one | `InvoiceService.getById` | GET | `/api/invoices/{id}` | — | `InvoiceResponse` | Yes | customer, finance, support, it_admin |
| Payments — list | `PaymentService.loadByCustomer` | GET | `/api/payments/customer/{customerId}` | — | `PaymentResponse[]` → `payment.model.ts` | Yes | customer, finance, it_admin |
| Pay invoice | `PaymentService.pay` | POST | `/api/payments` | `PaymentRequest` | `PaymentResponse` | Yes | customer, finance, it_admin |
| Payment methods — list | `PaymentMethodService.loadByCustomer` | GET | `/api/payment-methods/customer/{customerId}` | — | `PaymentMethod[]` → `payment-method.model.ts` | Yes | customer, finance, it_admin |
| Payment methods — delete | `PaymentMethodService.remove` | DELETE | `/api/payment-methods/{id}` | — | `String` | Yes | customer, finance, it_admin |
| Support tickets — list | `SupportTicketService.loadByCustomer` | GET | `/api/tickets/customer/{customerId}` | — | `SupportTicket[]` → `support-ticket.model.ts` | Yes | customer, support, it_admin |
| Ticket — create | `SupportTicketService.create` | POST | `/api/tickets?customerId={id}` | `CreateTicketRequest` (SupportTicket subset) | `SupportTicket` | Yes | customer, support, it_admin |
| Ticket — resolve | `SupportTicketService.resolve` | PUT | `/api/tickets/{id}/resolve` | — | `SupportTicket` | Yes | customer, support, it_admin |
| Ticket — close | `SupportTicketService.close` | PUT | `/api/tickets/{id}/close` | — | `SupportTicket` | Yes | customer, support, it_admin |
| Employees — list | `EmployeeService.loadUsers` | GET | `/api/admin/users` | — | `UserResponse[]` → `employee.model.ts` | Yes | it_admin |
| Employee — create | `EmployeeService.create` | POST | `/api/admin/users` | `EmployeeRequest` | `EmployeeResponse` | Yes | it_admin |
| Employee — status | `EmployeeService.updateStatus` | PUT | `/api/admin/users/{id}/status` | `UpdateUserStatusRequest` | (user) | Yes | it_admin |
| Employee — reset pw | `EmployeeService.resetPassword` | PUT | `/api/admin/users/{id}/reset-password` | `ResetPasswordRequest` | message | Yes | it_admin |
| Audit logs | `AuditLogService.loadAll` | GET | `/api/audit-logs` | — | `AuditLog[]` → `audit-log.model.ts` | Yes | it_admin |
| **Dashboard** *(backend pending)* | — (no service yet) | GET | `/api/dashboard` | — | `FinanceDashboardResponse`? (unconfirmed) | Yes | all |
| **Reports** *(backend pending)* | `ReportsService` (stub) | — | *(not implemented)* | — | *(to be defined)* | Yes | finance, it_admin |

> ⚠️ **Important endpoint note:** Support tickets use **`/api/tickets`** (the real `@RequestMapping`), **not** `/api/support-tickets`.

---

## 4. Frontend → Backend mapping, per feature (Part 10‑C)

```
LoginComponent → AuthService.login() → POST /api/auth/login → AuthController
   → LoginRequest → LoginResponse → JWT → localStorage → jwtInterceptor → Dashboard

ProfileComponent → CustomerService.loadMe() → GET /api/customers/me → CustomerController
   → CustomerResponse → customer.model.ts → profile form

ServicesList / ServiceDetail → ServiceCatalogService → /api/services(/{id}) → SaasServiceController
   → SaasService entity → service-catalog.model.ts → service cards + plans

PlansList / ServiceDetail → SubscriptionPlanService → /api/plans(...) → SubscriptionPlanController
   → SubscriptionPlan entity → PlanCard

DiscountsList → DiscountService → /api/discounts(...) → DiscountController
   → Discount entity → discount.model.ts → discounts table

SubscriptionsList (+dialogs) → SubscriptionService → /api/subscriptions(...) → SubscriptionController
   → SubscribeRequest / SubscriptionResponse / TrialStatusResponse → subscription.model.ts

UsagePage → UsageService → GET /api/usage/subscription/{id} → UsageController
   → UsageDataResponse → usage.model.ts → summary cards + ngx-charts line

InvoicesList / InvoiceDetail → InvoiceService → /api/invoices(...) → InvoiceController
   → InvoiceResponse → invoice.model.ts → table + detail + print-PDF

PaymentsList (+PayInvoice) → PaymentService → /api/payments(...) → PaymentController
   → PaymentRequest / PaymentResponse → payment.model.ts
PaymentMethods → PaymentMethodService → /api/payment-methods(...) → PaymentMethodController
   → PaymentMethod → payment-method.model.ts

TicketsList (+dialogs) → SupportTicketService → /api/tickets(...) → SupportTicketController
   → CreateTicketRequest / SupportTicket → support-ticket.model.ts

EmployeesList (+dialogs) → EmployeeService → /api/admin/users(...) → Admin/UserController
   → EmployeeRequest / EmployeeResponse / UserResponse → employee.model.ts

AuditLogs → AuditLogService → GET /api/audit-logs → AuditLogController
   → AuditLog → audit-log.model.ts → table + client-side search
```

---

## 5. Report for your Backend AI IDE (Part 10‑B)

> Hand this section to the backend generator. It is **derived from the frontend**, not invented.
> Most controllers already exist in your backend; this is the exact shape the frontend expects.

### Base + cross‑cutting
- **Base path:** `/api`. **Port:** `8083` (frontend default).
- **CORS:** allow origin `http://localhost:4200` (add the frontend laptop's IP when remote).
- **Auth:** JWT bearer. `POST /api/auth/login` and `POST /api/auth/register` are public; **all other endpoints require a valid JWT**. Return **401** when missing/invalid.
- **Roles (exact string values, lowercase):** `customer`, `finance`, `product`, `support`, `it_admin`.
- **Serialization:** enums serialize by `name()` → **lowercase** strings (e.g. `Subscription.Status.trial` → `"trial"`). `LocalDate` → `"2026-01-01"`, `LocalDateTime` → ISO string, `BigDecimal` → JSON number.

### Controllers the frontend calls (with methods)
- **AuthController** — `login(LoginRequest)→LoginResponse{token,email,firstName,role}`, `register(RegisterRequest)→RegisterResponse`.
- **CustomerController** — `getMe()→CustomerResponse`, `updateMe(CustomerRequest)→CustomerResponse` (path `/api/customers/me`).
- **SaasServiceController** — CRUD on `/api/services`, body = `SaasService` entity, delete returns `String`.
- **SubscriptionPlanController** — `getAllPlans`, `getPlansByService`, `createPlan(serviceId, SubscriptionPlan)` at **`POST /api/plans/service/{serviceId}`**, `updatePlan(id, SubscriptionPlan)`, `deletePlan(id)`.
- **DiscountController** — `/api/discounts`: `createDiscount`, `getAllDiscounts`, `getDiscountById`, **`GET /validate/{code}`** (404 when invalid), `updateDiscount`, **`PUT /{id}/deactivate`**, `deleteDiscount`.
- **SubscriptionController** — `subscribe`, `getByCustomer`, `getById`, **`upgradePlan(id, newPlanId)`** (frontend sends `?newPlanId=`), `cancelSubscription`, `getTrialStatus` (returns the Map shape below).
- **InvoiceController** — `getByCustomer`, `getById` → `InvoiceResponse`.
- **PaymentController** — `getByCustomer`, `pay(PaymentRequest)` → `PaymentResponse`.
- **PaymentMethodController** — `getByCustomer`, `delete`. *(create/update pending a request DTO — frontend does not call them yet.)*
- **SupportTicketController** — mapped at **`/api/tickets`**: `getByCustomer`, `createTicket(@RequestParam customerId, @RequestBody SupportTicket)`, `resolve`, `close`.
- **Admin/UserController** — `/api/admin/users`: `getAllUsers→UserResponse[]`, `createEmployee(EmployeeRequest)→EmployeeResponse`, `updateStatus(UpdateUserStatusRequest)`, `resetPassword(ResetPasswordRequest)`.
- **AuditLogController** — `GET /api/audit-logs` → `AuditLog[]` (newest first).
- **DashboardController / ReportController** — **not yet expected** by the frontend (Backend Pending).

### Enums (exact values)
- `User.Role`: customer, finance, product, support, it_admin
- `Subscription.Status`: trial, active, cancelled, paused, expired
- `Invoice.Status`: (at least) pending, paid, overdue
- `SubscriptionPlan.PlanTier`: basic, pro, enterprise · `PricingType`: fixed, usage_based · `BillingCycle`: monthly, annual
- `PaymentMethod.PaymentType`: credit_card, debit_card, upi
- `Discount.DiscountType`: percentage, fixed_amount
- `SupportTicket.Category`: billing, subscription, technical, general · `Priority`: low, medium, high, urgent · `Status`: open, in_progress, resolved, closed

### Special response shapes
- **Trial status** (`GET /api/subscriptions/{id}/trial-status`) — a Map:
  `{ subscriptionId, status, trialEndDate:string|null, daysRemaining:number, isTrialActive:boolean, meterUsage:[{meterId,meterName,unit,usageConsumed,freeUnits,maxLimit}] }`

### Validation & errors the frontend expects
- **401** for missing/invalid JWT (interceptor sends `Bearer`).
- **404** from `GET /api/discounts/validate/{code}` when the coupon is invalid/inactive (frontend shows "Invalid or expired coupon").
- **409** on duplicate email (register / create employee) → frontend shows a friendly message.
- **400** on validation failure.

---

## 6. Files that must change to connect (Part 10‑D)

| File | Currently | Must change | Why |
|------|-----------|-------------|-----|
| `apps/dashboard/src/environments/environment.ts` | `apiUrl: localhost:8083/api`, `useMocks: true` | set correct `apiUrl`, `useMocks: false` | Point at real backend; stop mocking |
| `apps/dashboard/src/environments/environment.prod.ts` | `useMocks:false`, `apiUrl` placeholder | set prod `apiUrl` | For production builds |
| `apps/dashboard/src/app/app.config.ts` | registers mock interceptor **only when** `useMocks` | **no change needed** | Already conditional |
| `apps/dashboard/src/app/dev/mock-backend.interceptor.ts` + `mock-data.ts` | dev mock | **no change** (auto‑bypassed when `useMocks:false`); optionally delete later | Not shipped in prod path |
| `libs/core/.../interceptors/jwt.interceptor.ts` | attaches bearer | **no change** | Already correct |
| `libs/core/.../services/*.service.ts` | call real endpoints via `apiUrl` | **no change** | They already use `apiUrl` |
| `app.routes.ts`, `main.ts` | wired | **no change** | — |

**Net:** to connect, you edit **one file** (`environment.ts`) in the normal case.

## 7. Mock‑removal report (Part 10‑E)

| File | Mock used | Replace with | Backend API |
|------|-----------|--------------|-------------|
| `apps/dashboard/src/app/dev/mock-backend.interceptor.ts` | Intercepts & fakes ALL endpoints | Nothing — set `useMocks:false` so it's not registered | Real backend at `apiUrl` |
| `apps/dashboard/src/app/dev/mock-data.ts` | Canned DTO data | — | — |
| `libs/core/.../services/reports.service.ts` | Placeholder (no data) | Real HTTP service | Reports APIs (when built) |

**How to remove:** you don't have to delete anything — just set `useMocks: false`. Requests then bypass the mock interceptor and hit `apiUrl`. When you're confident, you may delete the `apps/dashboard/src/app/dev/` folder and the conditional in `app.config.ts` for a clean prod codebase.

## 8. Integration order & debugging (Part 10‑F)

1. **Backend starts on :8083, base `/api`, CORS allows :4200.** → `GET /api/audit-logs` in a browser/postman with a JWT returns JSON.
2. **`useMocks:false`, restart `npx nx serve dashboard`.**
3. **Login** (`it_admin@demo.io`/real creds). Expect redirect to `/dashboard`, `localStorage.subscript.auth` set. *Common error:* CORS block (browser console) → fix backend CORS. 401 → check credentials / JWT issuance.
4. **Profile** → `GET /api/customers/me`. *Common error:* 403 if role mapping differs; 404 if the customer record doesn't exist for that user.
5. **Services / Plans / Discounts** (login as `product`). Expect lists to load. *Common error:* enum casing mismatch (backend must emit lowercase).
6. **Subscriptions / Usage / Invoices / Payments** (login as `customer`). These use `customerId` from `GET /api/customers/me`, so profile must resolve first.
7. **Support tickets** → confirm base is **`/api/tickets`**.
8. **Employees / Audit logs** (login as `it_admin`).
9. Feature by feature until the checklist in SETUP.md is green.

**Debugging tips:** open browser DevTools → Network to see the actual request URL, status, and payload; DevTools → Application → Local Storage → `subscript.auth` to inspect the JWT/role; Console for any runtime error.
