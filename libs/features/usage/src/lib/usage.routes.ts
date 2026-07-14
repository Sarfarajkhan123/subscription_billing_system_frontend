import { Route } from '@angular/router';

/** Usage feature routes — lazy-loaded standalone component. */
export const usageRoutes: Route[] = [
  {
    path: '',
    title: 'Usage · Subscript',
    loadComponent: () => import('./usage-page/usage-page').then((m) => m.UsagePage),
  },
];
