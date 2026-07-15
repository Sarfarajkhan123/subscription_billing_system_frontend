import { Route } from '@angular/router';

/** Usage feature routes — lazy-loaded standalone component. */
export const usageRoutes: Route[] = [
  {
    path: '',
    title: 'Usage · Subscript',
    loadComponent: () => import('./usage-page/usage-page').then((m) => m.UsagePage),
  },
];

/** Usage Simulator routes — generate real traffic (customer / it_admin). */
export const usageSimulatorRoutes: Route[] = [
  {
    path: '',
    title: 'Usage Simulator · Subscript',
    loadComponent: () =>
      import('./usage-simulator/usage-simulator').then((m) => m.UsageSimulator),
  },
];
