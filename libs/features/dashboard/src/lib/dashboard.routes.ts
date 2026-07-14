import { Route } from '@angular/router';

/** Dashboard feature routes — lazy-loaded standalone component. */
export const dashboardRoutes: Route[] = [
  {
    path: '',
    title: 'Dashboard · Subscript',
    loadComponent: () => import('./dashboard/dashboard').then((m) => m.Dashboard),
  },
];
