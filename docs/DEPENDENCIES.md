# Dependency Report (Part 3)

Every entry is from `package.json`. "Module" = where in *this* project it shows up.

## Runtime dependencies (`dependencies`)

| Dependency | Purpose | Why we need it | Used in which module |
|------------|---------|----------------|----------------------|
| `@angular/core` | Angular framework core (components, DI, **signals**, change detection) | The framework itself | Everywhere |
| `@angular/common` | Common directives/pipes + **HttpClient** (`@angular/common/http`) | Control‑flow (`@if/@for`), pipes (`currency`, `date`, `number`), and all HTTP | Every component & service |
| `@angular/compiler` | Compiles templates | Required at build/runtime for JIT/AOT | Build tooling |
| `@angular/forms` | **Reactive forms** (`FormBuilder`, `FormControl`, `Validators`) | All forms (login, register, profile, all dialogs) | `feature-auth`, `feature-profile`, all form dialogs |
| `@angular/router` | Client‑side routing, lazy loading, guards | Route table, `authGuard`/`roleGuard`, `loadChildren` | `apps/dashboard`, `libs/core/guards`, every feature's `*.routes.ts` |
| `@angular/platform-browser` | Bootstraps Angular in the browser + Material animation providers | App runs in a browser | `apps/dashboard/src/main.ts`, `app.config.ts` |
| `@angular/platform-browser-dynamic` | JIT bootstrap support | Pulled in by the toolchain | Build tooling |
| `@angular/animations` | Animation engine | Required by some Material components (e.g. `mat-select`); wired via `provideAnimations()` | `app.config.ts` |
| `@angular/material` | Material Design component library | Cards, tables, dialogs, form fields, selects, checkboxes, buttons, icons, snackbar, sidenav, tooltip, menu, progress spinner/bar | `libs/shared/ui/*`, `libs/layout/*`, every feature |
| `@angular/cdk` | Component Dev Kit (Material's foundation) | `BreakpointObserver` (responsive shell), overlay/dialog primitives | `libs/layout/dashboard-shell`, dialogs |
| `@swimlane/ngx-charts` | Declarative D3 charts for Angular | Usage line chart (`ngx-charts-line-chart`); future Reports charts | `libs/features/usage` |
| `rxjs` | Reactive streams | HttpClient returns `Observable`s; `tap`, `forkJoin`, `of`, `delay`, `throwError` | Every service, the mock interceptor |
| `zone.js` | Async change‑detection zone | Angular's default change detection | `apps/dashboard` polyfills |

## Dev dependencies (`devDependencies`)

| Dependency | Purpose | Why we need it |
|------------|---------|----------------|
| `nx`, `@nx/workspace` | Monorepo engine (task running, caching, project graph, generators) | Runs `serve`/`build`/`lint`/`test`, enforces module boundaries |
| `@nx/angular` | NX ↔ Angular integration + generators | `nx g @nx/angular:library`, Angular executors |
| `@nx/eslint`, `@nx/eslint-plugin` | Lint target + workspace lint rules | `nx lint`, module‑boundary rules |
| `@nx/jest` | Jest test target | `nx test <project>` |
| `@nx/js`, `@nx/web` | JS/Web executors used by the toolchain | Build/serve plumbing |
| `@angular/cli`, `@angular/build` | Angular build system (esbuild‑based `@angular/build:application`) | Actual production/dev builds |
| `@angular-devkit/*`, `@schematics/angular` | Angular schematics/devkit | Code generation & build internals |
| `@angular/compiler-cli`, `@angular/language-service` | AOT compiler + IDE language service | Template type‑checking, editor support |
| `typescript` | The language | Compiles all `.ts` |
| `angular-eslint`, `typescript-eslint`, `eslint`, `@eslint/js`, `eslint-config-prettier` | Linting | Static analysis, unused‑import detection, Angular best practices |
| `jest`, `jest-preset-angular`, `jest-environment-jsdom`, `ts-jest`, `@types/jest`, `jest-util` | Unit testing | e.g. `menu.config.spec.ts` (role→menu matrix tests) |
| `playwright` | Headless browser automation | Used to run the end‑to‑end validation of every route/role/dialog |
| `@swc/core`, `@swc-node/register`, `@swc/helpers` | Fast TS transpile for tooling | Speeds up NX/Jest |
| `prettier` | Code formatter | Consistent formatting |
| `tslib` | TypeScript runtime helpers | Emitted helper functions |
| `@types/node` | Node type definitions | Types for build scripts |
| `ts-node` | Run TS files directly | Config files / tooling |

## Not used (so you don't go looking)
- **No Tailwind**, **no Bootstrap** — styling is SCSS + the Material theme (`apps/dashboard/src/styles.scss`).
- **No NgRx / Redux** — state is Angular **Signals** inside services (see ARCHITECTURE.md).
- **No Axios / fetch wrappers** — HTTP is Angular's `HttpClient`.
