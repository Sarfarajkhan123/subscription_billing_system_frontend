import { Route } from '@angular/router';

/** Plans feature routes — lazy-loaded standalone component. */
export const plansRoutes: Route[] = [
  {
    path: '',
    title: 'Plans · Subscript',
    loadComponent: () => import('./plans-list/plans-list').then((m) => m.PlansList),
  },
];
