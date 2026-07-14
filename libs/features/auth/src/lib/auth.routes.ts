import { Route } from '@angular/router';

/**
 * Auth feature routes — lazy-loaded standalone components (no NgModules).
 * Mounted at the app root so URLs are /login and /register.
 */
export const authRoutes: Route[] = [
  {
    path: 'login',
    title: 'Sign in · Subscript',
    loadComponent: () => import('./login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'Create account · Subscript',
    loadComponent: () => import('./register/register').then((m) => m.Register),
  },
];
