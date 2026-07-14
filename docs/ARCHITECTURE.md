# Architecture & Technical‑Lead Guide (Parts 5, 8, 11, 12)

> Titled for your review: **"Complete Angular Frontend Architecture & Integration Guide"**.
> Written with Spring Boot analogies.

## 1. Big picture

```
        ┌─────────────────────────── apps/dashboard (the ONE app) ───────────────────────────┐
        │  main.ts → bootstrapApplication(App, appConfig)                                     │
        │  app.config.ts  = providers (router, HttpClient+interceptors, animations, APP_ENV)  │
        │  app.routes.ts  = route table (public /login,/register + guarded shell + children)  │
        │  environments/  = apiUrl + useMocks                                                 │
        │  dev/           = mock backend (dev only)                                           │
        └───────────────┬────────────────────────────────────────────────────────────────────┘
                        │ imports libraries by path alias @subscript-frontend/*
   ┌────────────────────┼─────────────────────────────────────────────────────────────┐
   ▼                    ▼                         ▼                                      ▼
libs/core           libs/shared              libs/layout                        libs/features/*
(no UI)             (reusable UI)            (the shell)                        (one lib per page)
- models            - UiTable                - DashboardShell                   - feature-auth
- services (HTTP)   - StatusBadge            - Header                           - feature-profile
- auth store        - ConfirmDialog          - Sidebar                          - feature-services
- interceptors      - PlanCard               - Footer                           - feature-plans
- guards            - PlanFormDialog                                            - feature-discounts
- config token      - ToastService                                             - feature-subscriptions … etc.
                    - menu.config
```

**Spring analogy:** `libs/core` ≈ your service + repository + DTO layer; `libs/features` ≈ controllers+views per domain; `libs/shared` ≈ shared utility beans/components; `apps/dashboard` ≈ the Spring Boot main application that wires everything.

## 2. NX workspace (Part 5)

**What NX is:** a monorepo build system. One repo holds one *app* and many *libraries*; NX handles building, caching, linting, testing, and **enforces boundaries** between libs.

- **`apps/`** — deployable applications. Here: **`dashboard`** (the browser app).
- **`libs/`** — non‑deployable code imported by the app (and by each other) via TypeScript **path aliases** defined in `tsconfig.base.json`, e.g. `@subscript-frontend/core`.
- **Why NX?** Clear separation of concerns, enforced dependency direction (features may use shared/core, but core never imports features), incremental builds/caching, and easy generation of new libs. It scales far better than one giant `src/app`.

**Layer rules (dependency direction):**
```
features  ──►  shared  ──►  core
    │            │
    └────────────┴────────►  core
layout    ──►  shared, core
```
core depends on nothing internal; features never import other features.

## 3. Folders explained (Parts 5, 11 — Explain Every Folder)

| Folder | Spring analogy | Contents | If removed… |
|--------|----------------|----------|-------------|
| `apps/dashboard/` | `@SpringBootApplication` module | bootstrap, routes, env, mock, global styles | no app to run |
| `apps/dashboard/src/environments/` | `application-*.properties` | `apiUrl`, `useMocks` | build fails (env import) |
| `apps/dashboard/src/app/dev/` | test fixtures / in‑memory DB | mock interceptor + data | mocks off; app needs real backend |
| `libs/core/` | service+repository+DTO layer | models, services, auth store, guards, interceptors, `APP_ENVIRONMENT` | app cannot talk to backend or guard routes |
| `libs/core/src/lib/models/` | DTO package | TypeScript interfaces mirroring Java DTOs/entities | services & components lose their types |
| `libs/core/src/lib/services/` | `@Service` classes | one Angular service per domain, owns HTTP + signal state | no data fetching |
| `libs/core/src/lib/auth/` | security session | `AuthStore` (JWT + user signals + localStorage) | no login state |
| `libs/core/src/lib/guards/` | `@PreAuthorize` / filters | `authGuard`, `roleGuard` | routes unprotected |
| `libs/core/src/lib/interceptors/` | `OncePerRequestFilter` | `jwtInterceptor` | requests unauthenticated |
| `libs/shared/` | shared components/utilities | `UiTable`, `StatusBadge`, `ConfirmDialog`, `PlanCard`, `PlanFormDialog`, `ToastService`, `menu.config` | massive UI duplication |
| `libs/layout/` | the page frame / master template | `DashboardShell` (header+sidebar+outlet+footer) | no app chrome |
| `libs/features/<name>/` | a controller + its views | components, `*.routes.ts`, dialogs for one page | that page 404s |
| `assets/` (Material icons, favicon in `public/`) | `src/main/resources/static` | static files | missing icons/favicon |

## 4. Standalone components (Part 5)

Angular 20 has **no NgModules**. Each component declares its own `imports: [...]`.

```ts
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, MatCardModule, MatInputModule /* … */],
  templateUrl: './login.html',
})
export class Login { /* … */ }
```
**Spring analogy:** like a self‑contained `@Controller` that declares exactly which beans it needs — no big central `@Configuration` listing everything. Result: simpler, tree‑shakeable, lazy‑loadable.

## 5. Signals — state management (Parts 5, 8, 11)

**No NgRx.** State lives in **Signals** inside services.

| Signal type | What it is | Example in project |
|-------------|-----------|--------------------|
| `signal(x)` (writable) | a reactive value box | `private _profile = signal<CustomerResponse|null>(null)` in `CustomerService` |
| `.asReadonly()` | expose read‑only outward | `readonly profile = this._profile.asReadonly()` |
| `computed(() => …)` | derived value, auto‑recomputes | `role = computed(() => this._user()?.role ?? null)` in `AuthStore` |
| `effect(() => …)` | run code when signals change | Profile form patches itself when `profile()` loads |

**Flow:** component reads `service.profile()` in the template → service does HTTP → sets the signal → template re‑renders automatically. No subscriptions to manage, no boilerplate.

**Why Signals instead of NgRx?** NgRx (actions/reducers/effects/selectors) is heavy for a CRUD dashboard. Signals give reactive state with ~10 lines per service, are the modern Angular default, and are trivial to reason about (a service *is* the store). See HOW-THIS-FRONTEND-WORKS.md for a worked example.

## 6. Routing & lazy loading (Parts 5, 11)

- **Public routes** `/login`, `/register` render outside the shell.
- Everything else is a **child** of the guarded `DashboardShell` (so header/sidebar/footer wrap every page).
- Each feature is **lazy‑loaded** with `loadChildren: () => import('@subscript-frontend/feature-x').then(m => m.xRoutes)` — its JS chunk downloads only when you visit it (you saw separate `login`, `plans`, `usage`… chunks in the build).
- **Guards:** the shell has `canActivate:[authGuard]`; each feature route adds `canActivate:[roleGuard(...)]` mirroring the sidebar permissions.

```
appRoutes
├─ /login, /register           (public)
└─ '' → DashboardShell [authGuard]
   ├─ '' → redirect /dashboard
   ├─ dashboard   (all)
   ├─ profile     (all)
   ├─ services    [roleGuard(product,it_admin)]        (lazy)
   ├─ plans       [roleGuard(product,it_admin)]        (lazy)
   ├─ discounts   [roleGuard(product,it_admin)]        (lazy)
   ├─ subscriptions [roleGuard(customer,support,it_admin)] (lazy)
   ├─ … invoices, payments, usage, support, employees, audit-logs, reports
   └─ ** → redirect ''            (no dead ends)
```

## 7. HTTP flow & interceptors (Parts 5, 8, 11)

```
Button click → Component method → Service method → HttpClient.get/post(...)
   → jwtInterceptor adds "Authorization: Bearer <token>"
   → [dev only] mockBackendInterceptor answers if useMocks & route matches
   → Backend
   → Response DTO → service .tap()/subscribe → sets a signal
   → Template reads signal → re-renders
```

Interceptors are registered once in `app.config.ts`:
```ts
provideHttpClient(withInterceptors(
  environment.useMocks ? [jwtInterceptor, mockBackendInterceptor] : [jwtInterceptor]
))
```

## 8. Guards (Parts 5, 11)

- **`authGuard`** (`CanActivateFn`): not logged in → `router.createUrlTree(['/login'], {queryParams:{returnUrl}})`.
- **`roleGuard(...roles)`** (factory returning `CanActivateFn`): logged in but wrong role → redirect `/dashboard`; not logged in → `/login`.

Both read the `AuthStore` signals (`isAuthenticated()`, `role()`). The **sidebar menu** and the **route guards** use the **same** role matrix (`libs/shared/.../menu.config.ts`), so what a user can *see* equals what they can *reach*.

## 9. Environment & config token (Part 5)

Library code must never import the app's `environment.ts` (that would couple a lib to an app). Instead:
- `libs/core/.../config/app-environment.ts` defines `interface AppEnvironment` + `APP_ENVIRONMENT` (an `InjectionToken`).
- `app.config.ts` provides it: `{ provide: APP_ENVIRONMENT, useValue: environment }`.
- Services `inject(APP_ENVIRONMENT).apiUrl`.

## 10. Component & service hierarchy (Part 8)

**Component tree:**
```
App (router-outlet)
├─ Login / Register                (public)
└─ DashboardShell
   ├─ Header  (user menu, logout, mobile toggle)
   ├─ Sidebar (menuForRole(role) → nav list)
   ├─ <router-outlet>  → the active feature page
   │     e.g. SubscriptionsList → opens SubscribeDialog / UpgradeDialog / TrialStatusDialog
   └─ Footer
```

**Service hierarchy (all `providedIn:'root'` singletons):**
```
AuthStore ◄── AuthService, jwtInterceptor, guards
APP_ENVIRONMENT ◄── every *.service.ts
CustomerService ◄── many features (resolves customerId from /customers/me)
Domain services: Subscription, Invoice, Payment, PaymentMethod, Usage,
   ServiceCatalog, SubscriptionPlan, Discount, SupportTicket, Employee, AuditLog, Reports(stub)
ToastService ◄── every feature (success/error snackbars)
```

## 11. Per‑file "why it exists" (Part 11 — Explain Every Important File)

| File | Why it exists | When it runs | Remove it → |
|------|---------------|--------------|-------------|
| `main.ts` | Bootstraps Angular | on page load | app won't start |
| `app.config.ts` | Registers all providers | at bootstrap | no router/HTTP/animations |
| `app.routes.ts` | Route table + guards + lazy loading | on navigation | no routing |
| `app.ts` | Root component (just `<router-outlet/>`) | always mounted | nothing renders |
| `environments/environment.ts` | apiUrl + useMocks | imported at bootstrap | build fails |
| `core/config/app-environment.ts` | Env DI token | injected by services | services can't read apiUrl |
| `core/auth/auth.store.ts` | JWT + user signals + localStorage | on login/logout/refresh | no session |
| `core/services/auth.service.ts` | login/register/logout HTTP | on auth actions | can't authenticate |
| `core/interceptors/jwt.interceptor.ts` | Adds bearer token | every HTTP request | all requests 401 |
| `core/guards/auth.guard.ts` / `role.guard.ts` | Route protection | on navigation | routes unprotected |
| `shared/constants/menu.config.ts` | **Single** role→menu matrix | sidebar + dashboard tiles | menu/roles break |
| `shared/ui/table/ui-table.ts` | Generic config‑driven table | invoices/payments/support/employees/audit/discounts | duplicate table code everywhere |
| `layout/dashboard-shell/*` | The one shell for all roles | after login | no page frame |
| `<feature>/*.routes.ts` | Lazy route for that page | on visit | that page 404s |
| `apps/.../dev/mock-backend.interceptor.ts` | Dev fake backend | when `useMocks:true` | app needs real backend to run |

## 12. Why these choices (Part 12)
- **Why NX?** Enforced module boundaries, per‑lib builds/caching, clean scaling from 1 → many features.
- **Why standalone components?** Simpler mental model, tree‑shaking, per‑route lazy loading, no NgModule bookkeeping — the Angular 20 default.
- **Why Signals over NgRx?** This is CRUD over REST; Signals give reactive state at a fraction of the ceremony, are the framework default, and keep state next to the service that owns the HTTP.
- **Why one shell, role‑filtered menu?** One layout, one menu config → no divergence between "what I see" and "what I can reach"; adding a role or module is a one‑line change.
- **Why mock mode?** Lets the whole UI be built, demoed, and validated with zero backend, then switch to real APIs by editing one flag.

## 13. Error handling & states (Part 12)
Every data page implements four states: **loading** (spinner), **error** (message + Retry), **empty** (friendly placeholder), **success** (data + toast on writes). Friendly HTTP‑status mapping lives in components (e.g. 401→"Invalid email or password", 409→"already exists"). Global bootstrap error listener via `provideBrowserGlobalErrorListeners()`.

## 14. Production deployment (Part 12)
`npx nx build dashboard --configuration=production` → static files in `dist/apps/dashboard/browser`. Serve them from any static host / Nginx / Spring Boot `static/`. Set `environment.prod.ts` `apiUrl` to the deployed backend and `useMocks:false` (already false in prod). It's a SPA → configure the host to fall back to `index.html` for unknown paths (client‑side routing).
