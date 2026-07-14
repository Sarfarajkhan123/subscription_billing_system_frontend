import { Route } from '@angular/router';

/** Subscriptions feature routes — lazy-loaded standalone component. */
export const subscriptionsRoutes: Route[] = [
  {
    path: '',
    title: 'My Subscriptions · Subscript',
    loadComponent: () =>
      import('./subscriptions-list/subscriptions-list').then(
        (m) => m.SubscriptionsList,
      ),
  },
];
