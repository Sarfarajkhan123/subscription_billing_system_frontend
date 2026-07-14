# Subscript Frontend — Documentation

This folder is the complete guide to the **Subscript** Angular frontend: how to set it
up on a new machine, how it is built, and how to connect it to the Spring Boot backend.

> Written for a developer who **knows Java / Spring Boot well but is new to Angular**.

## Read in this order

| # | File | What it covers | Your prompt "Parts" |
|---|------|----------------|---------------------|
| 1 | [SETUP.md](./SETUP.md) | Environment report, exact Node version, install steps, run/build commands, backend-connection checklist | Parts 1, 2, 7, 10‑D, 10‑F |
| 2 | [DEPENDENCIES.md](./DEPENDENCIES.md) | Every dependency, what it does, where it's used | Part 3 |
| 3 | [BACKEND-INTEGRATION.md](./BACKEND-INTEGRATION.md) | environment/apiUrl/useMocks, auth flow, the full API contract table, frontend→backend mapping, mock‑removal, the report to hand your Backend AI | Parts 4, 10 |
| 4 | [ARCHITECTURE.md](./ARCHITECTURE.md) | NX, folders, signals, standalone components, lazy loading, guards, interceptors, per‑file "why it exists", Technical‑Lead doc | Parts 5, 8, 11, 12 |
| 5 | [FEATURES.md](./FEATURES.md) | Every feature: folder, components, service, models, routes, API calls, UI + data flow | Parts 6, 11 |
| 6 | [HOW-THIS-FRONTEND-WORKS.md](./HOW-THIS-FRONTEND-WORKS.md) | Beginner guide: Angular concepts explained with Spring analogies | Part 9 |

## 30‑second summary

- **Stack:** Angular 20 (standalone + Signals) · NX 21 monorepo · Angular Material 20 · ngx‑charts 24 · TypeScript 5.9 · RxJS 7.8. No Tailwind, no NgRx.
- **One app** (`apps/dashboard`) + **many libraries** (`libs/core`, `libs/shared`, `libs/layout`, `libs/features/*`).
- **Backend contract:** base URL `http://localhost:8083/api`, JWT bearer auth, role‑based UI (`customer`, `finance`, `product`, `support`, `it_admin`).
- **Mock mode:** `useMocks: true` in `environment.ts` serves DTO‑shaped fake data with **no backend**. Flip to `false` to hit real Spring Boot.
- **Status:** frontend complete & validated. Remaining work is backend‑only (see SETUP.md §Remaining).
