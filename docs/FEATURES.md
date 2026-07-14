# Feature Walkthrough (Parts 6 & 11)

For each feature: **business purpose · folder · components · service · models · route/role · API · UI & data flow**.
Common pattern for every feature:
```
Component (reads service signals) → Service method → HttpClient → jwtInterceptor → Backend
   → Response DTO → service sets signal → template re-renders. Writes show a ToastService toast.
```
Customer‑scoped pages first resolve `customerId` via `CustomerService.loadMe()` (`GET /api/customers/me`), because the JWT/login response does **not** include `customerId`.

---

## 1. Authentication — `libs/features/auth`
- **Purpose:** log in, register (customers only), log out.
- **Components:** `login/`, `register/` (+ shared `_auth-shared.scss`). `auth.routes.ts` → `/login`, `/register` (public, outside the shell).
- **Service/Models:** `AuthService` + `AuthStore` (core); `LoginRequest/Response`, `RegisterRequest/Response` (`auth.model.ts`).
- **Flow:** typed reactive form → `AuthService.login()` → `POST /api/auth/login` → `AuthStore.setSession()` (JWT+user to localStorage + signals) → redirect to `returnUrl`/`dashboard`. Register never shows a role selector.

## 2. Dashboard — `libs/features/dashboard`
- **Purpose:** landing page: welcome + role‑filtered quick links + an **Overview** metrics section.
- **Component:** `dashboard/` (`dashboardRoutes` → `/dashboard`, all roles).
- **State:** reads `AuthStore.currentUser/role`; quick links from `menuForRole(role)`.
- **Backend:** **Backend Pending** — the Overview shows dashed placeholder tiles (MRR, ARR, Active subscriptions, Pending payments, Paid invoices) + a note; wire a `DashboardService` → `GET /api/dashboard` when the DTO exists. No data invented.

## 3. Profile — `libs/features/profile`
- **Purpose:** view/edit the logged‑in customer's company & contact details.
- **Component:** `profile/` (`/profile`, all roles).
- **Service/Model:** `CustomerService` (`profile/loading/error` signals, `loadMe()`, `updateMe()`); `CustomerResponse/Request` (`customer.model.ts`).
- **Flow:** on init `loadMe()` → `GET /api/customers/me`; an `effect()` patches the reactive form; **Save** → `PUT /api/customers/me` (preserves `userId`/`status`) → success toast. Right‑side read‑only card shows customerId/status/member‑since.

## 4. Services (catalog) — `libs/features/services`
- **Purpose:** Product Team manages the SaaS service catalog + view each service's plans.
- **Components:** `services-list/` (cards + New/Edit/Delete), `service-detail/` (service + its plans + Add/Edit/Delete plan), `service-form-dialog/`. Route `/services`, `/services/:id` — role **product, it_admin**.
- **Service/Model:** `ServiceCatalogService` (CRUD, `services` signal); `SaasService`, `ServiceWriteRequest` (`service-catalog.model.ts`).
- **API:** `GET/POST/PUT/DELETE /api/services(/{id})` — body = `SaasService` entity.

## 5. Plans — `libs/features/plans`
- **Purpose:** manage subscription plans (pricing model, trial, billing cycle, usage limit, features).
- **Components:** `plans-list/` (grid of `PlanCard`s with manage actions). The **create/edit form is the shared `PlanFormDialog`** (`libs/shared/ui/plan-form-dialog`), also opened from Service detail. Route `/plans` — **product, it_admin**.
- **Service/Model:** `SubscriptionPlanService` (CRUD, `plans` signal); `SubscriptionPlan`, `PlanWriteRequest`.
- **API:** `GET /api/plans`, `GET /api/plans/service/{id}`, **`POST /api/plans/service/{serviceId}`**, `PUT/DELETE /api/plans/{id}`. On **edit**, `planTier`/`pricingType`/`trialDays` are locked (backend `updatePlan` ignores them).

## 6. Discounts — `libs/features/discounts`
- **Purpose:** promotional coupons (percentage / fixed amount), with activate/deactivate windows and usage caps.
- **Components:** `discounts-list/` (UiTable + row actions), `discount-form-dialog/`. Route `/discounts` — **product, it_admin**.
- **Service/Model:** `DiscountService`; `Discount`, `DiscountWriteRequest`, `DiscountType` (`discount.model.ts`).
- **API:** `/api/discounts` CRUD + **`GET /validate/{code}`** + **`PUT /{id}/deactivate`**.

## 7. Subscriptions — `libs/features/subscriptions`
- **Purpose:** customer's subscriptions: subscribe, upgrade, cancel, view trial status; **coupon validation**.
- **Components:** `subscriptions-list/` + dialogs `subscribe-dialog/` (browse plans + **validate coupon**), `upgrade-dialog/`, `trial-status-dialog/`. Route `/subscriptions` — **customer, support, it_admin**.
- **Service/Model:** `SubscriptionService` (list/subscribe/upgrade/cancel/getTrialStatus); `SubscribeRequest`, `SubscriptionResponse`, `TrialStatusResponse`.
- **API:** `GET /api/subscriptions/customer/{customerId}`, `POST /api/subscriptions`, `PUT /{id}/upgrade?newPlanId=`, `PUT /{id}/cancel`, `GET /{id}/trial-status`. Coupon: `DiscountService.validate(code)` → `GET /api/discounts/validate/{code}` (shows "applied — 20% off" or "invalid"; **no price math on the frontend** — the backend applies the discount at invoice generation later).

## 8. Usage — `libs/features/usage`
- **Purpose:** per‑subscription consumption: totals, an **ngx‑charts** API‑calls line chart, history table.
- **Component:** `usage-page/` (subscription picker). Route `/usage` — **customer, product, it_admin**.
- **Service/Model:** `UsageService` (`loadBySubscription`); `UsageDataResponse` (`usage.model.ts`).
- **API:** `GET /api/usage/subscription/{subscriptionId}`.

## 9. Invoices — `libs/features/invoices`
- **Purpose:** billing history + invoice detail + **PDF download**.
- **Components:** `invoices-list/` (UiTable), `invoice-detail/` (+ `invoice-print.ts`). Route `/invoices`, `/invoices/:id` — **customer, finance, support, it_admin**.
- **Service/Model:** `InvoiceService` (`loadByCustomer`, `getById`); `InvoiceResponse` (`invoice.model.ts`).
- **API:** `GET /api/invoices/customer/{customerId}`, `GET /api/invoices/{id}`. PDF = **client‑side** print (no backend PDF endpoint) via a formatted print window.

## 10. Payments — `libs/features/payments`
- **Purpose:** payment history, pay an invoice, manage saved payment methods.
- **Components:** `payments-list/` (history + "Pay an invoice"), `pay-invoice-dialog/`, `payment-methods/` (list + delete). Route `/payments`, `/payments/methods` — **customer, finance, it_admin**.
- **Services/Models:** `PaymentService` (`loadByCustomer`, `pay`) + `PaymentMethodService` (`loadByCustomer`, `remove`); `PaymentRequest/Response`, `PaymentMethod`.
- **API:** `GET /api/payments/customer/{id}`, `POST /api/payments`; `GET /api/payment-methods/customer/{id}`, `DELETE /api/payment-methods/{id}`. **Add/edit methods = Backend Pending** (no request DTO yet) — button disabled with a note.

## 11. Support Tickets — `libs/features/support`
- **Purpose:** create tickets, view history, resolve/close.
- **Components:** `tickets-list/` (UiTable), `ticket-create-dialog/`, `ticket-detail-dialog/`. Route `/support` — **customer, support, it_admin**.
- **Service/Model:** `SupportTicketService`; `SupportTicket`, `CreateTicketRequest`, ticket enums.
- **API (base `/api/tickets`):** `GET /customer/{customerId}`, `POST ?customerId=`, `PUT /{id}/resolve`, `PUT /{id}/close`.

## 12. Employees — `libs/features/employees`
- **Purpose:** admin console: list users, create employee (role assignment), change status, reset password.
- **Components:** `employees-list/` (UiTable + row actions), `employee-create-dialog/`, `status-dialog/`, `reset-password-dialog/`. Route `/employees` — **it_admin**.
- **Service/Model:** `EmployeeService`; `EmployeeRequest/Response`, `UserResponse`, `UpdateUserStatusRequest`, `ResetPasswordRequest`.
- **API:** `GET/POST /api/admin/users`, `PUT /api/admin/users/{id}/status`, `PUT /api/admin/users/{id}/reset-password`. (User.Status values not yet provided → status dialog uses a free‑text field with a TODO.)

## 13. Audit Logs — `libs/features/audit-logs`
- **Purpose:** system activity, newest first, with **client‑side search + action filter**.
- **Component:** `audit-logs/`. Route `/audit-logs` — **it_admin**.
- **Service/Model:** `AuditLogService`; `AuditLog` (`audit-log.model.ts`).
- **API:** `GET /api/audit-logs` (no server‑side filter → filter in the UI).

## 14. Reports — `libs/features/reports`
- **Purpose:** finance overview + revenue chart.
- **Component:** `reports-page/` (placeholder). Route `/reports` — **finance, it_admin**.
- **Service:** `ReportsService` = **stub** (no data, no HTTP). **Backend Pending** — build the DTOs/endpoints, then flesh out the service + page.
