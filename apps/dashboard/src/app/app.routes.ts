import { Route } from '@angular/router';
import { authGuard, roleGuard } from '@subscript-frontend/core';
import { DashboardShell } from '@subscript-frontend/layout';
import { authRoutes } from '@subscript-frontend/feature-auth';

/**
 * Root route table.
 *
 * - /login, /register  -> public (auth feature), rendered outside the shell.
 * - everything else     -> inside the single DashboardShell, guarded by authGuard.
 *   Feature child routes are lazy-loaded and will be added here one per feature,
 *   each wrapped with its own roleGuard mirroring the sidebar menu permissions.
 */
export const appRoutes: Route[] = [
  ...authRoutes,
  {
    path: '',
    component: DashboardShell,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadChildren: () =>
          import('@subscript-frontend/feature-dashboard').then(
            (m) => m.dashboardRoutes,
          ),
      },
      {
        // Profile — available to ALL roles, so only the shell's authGuard applies.
        path: 'profile',
        loadChildren: () =>
          import('@subscript-frontend/feature-profile').then(
            (m) => m.profileRoutes,
          ),
      },
      {
        path: 'services',
        canActivate: [roleGuard('product', 'it_admin')],
        loadChildren: () =>
          import('@subscript-frontend/feature-services').then(
            (m) => m.servicesRoutes,
          ),
      },
      {
        path: 'plans',
        canActivate: [roleGuard('product', 'it_admin')],
        loadChildren: () =>
          import('@subscript-frontend/feature-plans').then(
            (m) => m.plansRoutes,
          ),
      },
      {
        path: 'discounts',
        canActivate: [roleGuard('product', 'it_admin')],
        loadChildren: () =>
          import('@subscript-frontend/feature-discounts').then(
            (m) => m.discountsRoutes,
          ),
      },
      {
        path: 'subscriptions',
        canActivate: [roleGuard('customer', 'support', 'it_admin')],
        loadChildren: () =>
          import('@subscript-frontend/feature-subscriptions').then(
            (m) => m.subscriptionsRoutes,
          ),
      },
      {
        path: 'invoices',
        canActivate: [roleGuard('customer', 'finance', 'support', 'it_admin')],
        loadChildren: () =>
          import('@subscript-frontend/feature-invoices').then(
            (m) => m.invoicesRoutes,
          ),
      },
      {
        path: 'payments',
        canActivate: [roleGuard('customer', 'finance', 'it_admin')],
        loadChildren: () =>
          import('@subscript-frontend/feature-payments').then(
            (m) => m.paymentsRoutes,
          ),
      },
      {
        path: 'usage',
        canActivate: [roleGuard('customer', 'product', 'it_admin')],
        loadChildren: () =>
          import('@subscript-frontend/feature-usage').then(
            (m) => m.usageRoutes,
          ),
      },
      {
        path: 'usage-simulator',
        canActivate: [roleGuard('customer')],
        loadChildren: () =>
          import('@subscript-frontend/feature-usage').then(
            (m) => m.usageSimulatorRoutes,
          ),
      },
      {
        path: 'support',
        canActivate: [roleGuard('customer', 'support', 'it_admin')],
        loadChildren: () =>
          import('@subscript-frontend/feature-support').then(
            (m) => m.supportRoutes,
          ),
      },
      {
        path: 'employees',
        canActivate: [roleGuard('it_admin')],
        loadChildren: () =>
          import('@subscript-frontend/feature-employees').then(
            (m) => m.employeesRoutes,
          ),
      },
      {
        path: 'audit-logs',
        canActivate: [roleGuard('it_admin')],
        loadChildren: () =>
          import('@subscript-frontend/feature-audit-logs').then(
            (m) => m.auditLogsRoutes,
          ),
      },
      {
        path: 'reports',
        canActivate: [roleGuard('finance', 'it_admin')],
        loadChildren: () =>
          import('@subscript-frontend/feature-reports').then(
            (m) => m.reportsRoutes,
          ),
      },
      // Feature routes (Profile, Services, Plans, ...) get added here as each
      // feature is built, e.g.:
      // {
      //   path: 'customers',
      //   canActivate: [roleGuard('finance', 'support', 'it_admin')],
      //   loadChildren: () => import('@subscript-frontend/feature-customers')
      //     .then((m) => m.customersRoutes),
      // },
    ],
  },
  { path: '**', redirectTo: '' },
];
