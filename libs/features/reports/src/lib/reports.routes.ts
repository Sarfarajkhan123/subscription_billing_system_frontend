import { Route } from '@angular/router';

/** Reports feature routes — lazy-loaded standalone component. */
export const reportsRoutes: Route[] = [
  {
    path: '',
    title: 'Reports · Subscript',
    loadComponent: () =>
      import('./reports-page/reports-page').then((m) => m.ReportsPage),
  },
];
