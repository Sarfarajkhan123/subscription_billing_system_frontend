# How This Frontend Works (Part 9)

A from‑zero guide for a **Java / Spring Boot developer** who has never used Angular.
Every concept is explained with a Spring analogy and a real example from this project.

---

## 0. The one‑paragraph mental model
Angular is a **client‑side MVC framework that runs in the browser**. Instead of Spring rendering HTML on the server, the browser downloads a JavaScript app once, and that app renders pages, holds state, and calls your Spring Boot REST API over HTTP (JSON). Think of it as a *second application* whose "database" is your backend and whose "views" are HTML templates driven by TypeScript classes.

```
Browser (Angular app)  ── HTTP/JSON ──►  Spring Boot (REST API)  ──►  MySQL
   components + services                 controllers + services        tables
```

## 1. TypeScript = Java‑ish
- Strongly typed, classes, interfaces, generics, `private/readonly`.
- **`interface`** = a Java interface/record used purely for shape (erased at compile). Our `models/*.ts` are TypeScript mirrors of your Java DTOs.
- **Decorators** `@Component`, `@Injectable` = Java annotations (`@Controller`, `@Service`).

## 2. Components = Controller + View (Thymeleaf) combined
A **component** = a TypeScript class (`.ts`) + an HTML template (`.html`) + styles (`.scss`).

```ts
// login.ts  (the "controller" — logic)
@Component({ selector:'app-login', imports:[...], templateUrl:'./login.html' })
export class Login {
  readonly loading = signal(false);
  submit() { /* call AuthService.login() */ }
}
```
```html
<!-- login.html  (the "view") -->
<button [disabled]="loading()" (click)="submit()">Sign in</button>
```
- `[disabled]="..."` = **property binding** (TS → HTML).
- `(click)="submit()"` = **event binding** (HTML → TS).
- `{{ user()?.firstName }}` = **interpolation** (print a value).
- `@if / @for` = template control flow (like Thymeleaf `th:if` / `th:each`).

## 3. Dependency Injection = Spring DI
`@Injectable({ providedIn:'root' })` = a **singleton bean**. You "autowire" with `inject()`:
```ts
export class ProfileComponent {
  private customers = inject(CustomerService);   // like @Autowired CustomerService
}
```

## 4. Services = your `@Service` layer (they own HTTP + state)
```ts
@Injectable({ providedIn:'root' })
export class CustomerService {
  private http = inject(HttpClient);                     // Spring's RestTemplate/WebClient
  private env  = inject(APP_ENVIRONMENT);                // config (apiUrl)
  private _profile = signal<CustomerResponse|null>(null);// in-memory state
  readonly profile = this._profile.asReadonly();

  loadMe() {
    this.http.get<CustomerResponse>(`${this.env.apiUrl}/customers/me`)
      .subscribe(p => this._profile.set(p));             // store result in the signal
  }
}
```
The component reads `customers.profile()` in the template; when the signal changes, the view updates automatically.

## 5. Signals = auto‑updating variables (the state system)
No Redux/NgRx here. A **signal** is a value box you *call* to read:
```ts
const count = signal(0);   count();      // read -> 0
count.set(5);              count();      // read -> 5
const dbl = computed(() => count() * 2); // derived, recomputes automatically
```
When a signal changes, any template that read it **re‑renders** — no manual DOM updates, no observers to unsubscribe. This replaces a lot of ceremony you'd expect from a state library.

## 6. HttpClient + Observables = your HTTP client
`HttpClient.get()` returns an **Observable** (a lazy async stream — think `CompletableFuture` that you `.subscribe()` to). RxJS operators like `tap()` (side effect), `forkJoin()` (run several calls, wait for all) appear in a few services.

## 7. Interceptors = servlet filters
`jwtInterceptor` runs on **every** outgoing request and adds `Authorization: Bearer <token>` — exactly like a `OncePerRequestFilter` adding a header. In dev, a second interceptor fakes the backend when `useMocks:true`.

## 8. Routing = Spring MVC request mapping, but client‑side
`app.routes.ts` maps URL paths → components. Navigating changes the URL and swaps the component in `<router-outlet>` **without a full page reload**.
- **Lazy loading** (`loadChildren`) = the page's code downloads only when first visited (faster startup).
- **Guards** = route‑level security. `authGuard` (must be logged in) + `roleGuard('finance','it_admin')` (must have a role) ≈ `@PreAuthorize`.

## 9. Authentication end‑to‑end (real files)
```
/login (Login component)
  → AuthService.login({email,password})
    → POST http://localhost:8083/api/auth/login
      → LoginResponse { token, email, firstName, role }
  → AuthStore.setSession()
    → localStorage["subscript.auth"] = { token, user }
    → signals: token, currentUser, role, isAuthenticated=true
  → router → /dashboard
Later: every request → jwtInterceptor adds "Authorization: Bearer <token>"
Logout: AuthStore.clear() → localStorage removed → /login
```
JWT lives in **localStorage** (survives refresh; `AuthStore` re‑reads it on startup).

## 10. Role‑based UI (one source of truth)
`libs/shared/.../menu.config.ts` lists every menu item and which roles may see it. The **sidebar** renders `menuForRole(role)` and the **route guards** use the same matrix — so a user can never *see* a link they can't *open*, and vice‑versa. Example: `finance` sees Dashboard, Profile, Invoices, Payments, Reports.

## 11. The NX monorepo (folders)
```
apps/dashboard   = the runnable app (like your @SpringBootApplication)
libs/core        = models + services + auth + guards + interceptors   (no UI)
libs/shared      = reusable UI (tables, dialogs, badges, toasts) + menu config
libs/layout      = the shell (header + sidebar + footer)
libs/features/*  = one folder per page (auth, profile, services, plans, …)
```
Libraries import each other by alias, e.g. `import { AuthService } from '@subscript-frontend/core'`. Rule: **features → shared → core** (core depends on nothing internal).

## 12. Mock mode (why the app runs with no backend)
`environment.ts` has `useMocks: true`. A dev interceptor answers API calls with fake, correctly‑shaped data (`apps/dashboard/src/app/dev/`). This let the whole UI be built and tested before the backend existed. **To use the real backend: set `useMocks:false`** and point `apiUrl` at Spring Boot. Nothing else changes — the services already call the real endpoints.

## 13. A complete example: opening the Invoices page
```
1. You click "Invoices" in the sidebar.
2. Router matches /invoices, checks roleGuard(customer,finance,support,it_admin).
3. It lazy-loads feature-invoices; InvoicesList component mounts.
4. Component resolves customerId (CustomerService.loadMe → GET /api/customers/me),
   then InvoiceService.loadByCustomer(id) → GET /api/invoices/customer/{id}.
5. jwtInterceptor attaches the bearer token.
6. Backend returns InvoiceResponse[]; the service sets its `invoices` signal.
7. The template feeds the signal into <app-ui-table> → the table renders.
8. Click a row → router → /invoices/:id → InvoiceDetail → GET /api/invoices/{id}
   → amount breakdown + "Download PDF" (client-side print).
```

## 14. Commands you'll actually use
```powershell
npm install                                   # once, after cloning
npx nx serve dashboard                        # run dev server (http://localhost:4200)
npx nx build dashboard --configuration=production   # production build
npx nx run-many -t lint --all                 # lint everything
npx nx graph                                  # visualize the project dependencies
```

## 15. Glossary (Angular → Spring)
| Angular | Spring analogy |
|--------|----------------|
| Component | Controller + view |
| Service (`@Injectable`) | `@Service` bean |
| `inject()` | `@Autowired` |
| Interceptor | Servlet filter |
| Guard | `@PreAuthorize` |
| Signal | reactive field / in‑memory state |
| Observable | `CompletableFuture`/stream |
| `environment.ts` | `application.properties` |
| NX lib | Maven/Gradle module |
| `interface` (model) | DTO / record |
| Router | Spring MVC mappings (client‑side) |
```
```
