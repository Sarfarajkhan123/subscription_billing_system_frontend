import { Route } from '@angular/router';

/** Profile feature routes — lazy-loaded standalone component. */
export const profileRoutes: Route[] = [
  {
    path: '',
    title: 'My Profile · Subscript',
    loadComponent: () => import('./profile/profile').then((m) => m.Profile),
  },
];
