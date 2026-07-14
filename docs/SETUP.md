# Setup & Installation Guide

## Part 1 — Project Environment Report

All versions are read directly from `package.json`.

| Thing | Version / value | Notes |
|-------|-----------------|-------|
| **Angular** | **20.3.x** (`~20.3.0`) | Standalone components + Signals. No NgModules. |
| **NX** | **21.6.11** | Monorepo tooling / build orchestrator. |
| **Node.js required** | **^20.19.0 || ^22.12.0 || ^24.x** | Angular 20's supported range. |
| **Node.js to install (exact)** | **Node 22 LTS** (e.g. `v22.20.x`) — or **v24 LTS** | This project was built & tested on **v24.18.0**. Either 22 LTS or 24 LTS is safe; pick **22 LTS** if you want maximum ecosystem compatibility. |
| **npm required** | **≥ 10** (comes with Node) | Built with npm **11.16.0**. |
| **TypeScript** | **5.9.x** (`~5.9.2`) | |
| **RxJS** | **7.8.x** (`~7.8.0`) | Used by HttpClient + a few `tap`/`forkJoin` pipes. |
| **zone.js** | **0.15.x** | Angular change detection. |
| **Angular Material** | **20.2.x** (+ `@angular/cdk` 20.2.x) | All UI (cards, tables, dialogs, forms, sidenav, snackbar). |
| **@angular/animations** | **20.3.x** | Required by some Material components (e.g. `mat-select`). |
| **Tailwind** | **Not used** | Styling is SCSS + Angular Material theme. |
| **Chart library** | **@swimlane/ngx-charts 24.0.x** | Usage line chart (and future Reports charts). Depends on d3. |
| **UI libraries** | Angular Material 20, Angular CDK 20, ngx‑charts 24 | |
| **Testing** | Jest 29 (unit) + Playwright 1.61 (used for the verification E2E) | |
| **Lint** | ESLint 9 + angular-eslint 20 + typescript-eslint 8 | |
| **Browser support** | Evergreen browsers per Angular 20 baseline: latest Chrome, Edge, Firefox, Safari 16+ | No IE. |

### Build / run commands

`package.json` has **no `scripts`** — this is an **NX** workspace, so you drive it with `npx nx <target> <project>`.

| Purpose | Command |
|---------|---------|
| **Dev server** (hot reload, http://localhost:4200) | `npx nx serve dashboard` |
| **Dev server on a custom port** | `npx nx serve dashboard --port 4300` |
| **Production build** | `npx nx build dashboard --configuration=production` |
| **Development build** | `npx nx build dashboard` |
| **Unit tests (one project)** | `npx nx test shared` |
| **Unit tests (all)** | `npx nx run-many -t test --all` |
| **Lint (all projects)** | `npx nx run-many -t lint --all` |
| **See the project graph** | `npx nx graph` |

Production output lands in `dist/apps/dashboard/browser`.

---

## Part 2 — Installation Guide (fresh Windows laptop)

> Assume **nothing** is installed. Do these in order.

### 1. Install Node.js (includes npm)
Two options:

- **Recommended (matches this project):** install via `winget`:
  ```powershell
  winget install --id OpenJS.NodeJS.LTS -e --source winget
  ```
  Approve the Windows UAC prompt. This installs the current Node LTS + npm.
- **Or** download the **Windows LTS x64 installer** from <https://nodejs.org> (choose 22 LTS or 24 LTS), run it, keep **"Add to PATH"** checked.

After installing, **close and reopen the terminal**, then verify:
```powershell
node -v      # v22.x or v24.x
npm -v       # 10.x or 11.x
```

### 2. npm
Nothing to do — npm ships **with** Node.

### 3. Angular CLI — **not required**
You do **not** need a global `@angular/cli`. This is an NX workspace; use `npx nx …`.
(Optional, only if you like `ng` commands: `npm install -g @angular/cli@20`.)

### 4. NX — **not required globally**
`nx` is a dev‑dependency; `npx nx …` uses the local version. (Optional global: `npm install -g nx@21`.)

### 5. Git
```powershell
winget install --id Git.Git -e --source winget
```
(Or the installer from <https://git-scm.com>.) Verify: `git --version`.

### 6. Get the project + install dependencies
```powershell
git clone <your-repo-url> subscript-frontend
cd subscript-frontend
npm install
```

> **`npm install` vs `nx serve`:** `npm install` **downloads dependencies** into `node_modules`. `nx serve` **runs the app**. You run `npm install` **once** after cloning (and again when `package.json` changes); you run `nx serve` every time you want to develop.

### 7. Run it
```powershell
npx nx serve dashboard
```
Open <http://localhost:4200>. Because `useMocks: true`, it works **with no backend** — log in with any `<role>@demo.io` (e.g. `it_admin@demo.io`) and any password ≥ 6 chars.

> **Why `npx nx serve` and not `nx serve`?** `npx` runs the **locally‑installed** NX (the exact `21.6.11` this project needs). Bare `nx serve` only works if NX is installed globally and may be a different version. Prefer `npx nx …`.

---

## Part 7 — Backend Connection Checklist

```
[ ] Install Node 22 LTS (or 24 LTS)           node -v
[ ] git clone the repo
[ ] npm install                                # downloads node_modules
[ ] npx nx build dashboard --configuration=production   # must succeed, 0 errors
[ ] npx nx serve dashboard                     # runs on :4200 with mocks
[ ] Start the Spring Boot backend on :8083     # backend laptop / same machine
[ ] Confirm backend base path is /api          # http://<host>:8083/api
[ ] Edit apps/dashboard/src/environments/environment.ts:
        - set apiUrl to your backend URL (if not localhost:8083)
        - set useMocks: false
[ ] (If backend is on another laptop) enable CORS for the frontend origin,
    and use that laptop's LAN IP in apiUrl (not localhost)
[ ] Restart: npx nx serve dashboard
[ ] Login API works        -> POST /api/auth/login returns { token, email, firstName, role }
[ ] JWT stored             -> localStorage key "subscript.auth"
[ ] Dashboard loads        -> shell renders, sidebar matches your role
[ ] Profile loads          -> GET /api/customers/me
[ ] Services load          -> GET /api/services
[ ] Plans load             -> GET /api/plans
[ ] Subscriptions load     -> GET /api/subscriptions/customer/{id}
[ ] Invoices load          -> GET /api/invoices/customer/{id}
[ ] Payments load          -> GET /api/payments/customer/{id}
[ ] Usage loads            -> GET /api/usage/subscription/{id}
[ ] Support tickets load   -> GET /api/tickets/customer/{id}
[ ] Employees load         -> GET /api/admin/users
[ ] Audit logs load        -> GET /api/audit-logs
[ ] Discounts load         -> GET /api/discounts
[ ] Entire application connected
```

See **BACKEND-INTEGRATION.md** for the exact per‑feature endpoints, the auth flow, and the mock‑removal steps.

---

## Remaining work (BACKEND ONLY — the frontend is complete)

These render as clearly‑marked **"Backend pending"** UI today; no frontend change is needed:

1. `GET /api/dashboard` (+ role‑specific response DTOs) → Dashboard "Overview" metrics.
2. Reports APIs + DTOs → Reports page.
3. `PaymentMethod` **request** DTO → enables add/edit payment methods (list + delete already work).
4. Extend `SubscriptionController.subscribe(...)` to accept + apply the coupon during invoice generation (frontend already **validates** the coupon).
5. `@PreAuthorize` on services/plans/discounts write endpoints (frontend already gates via `roleGuard`).
