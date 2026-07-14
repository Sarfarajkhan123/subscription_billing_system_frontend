import { Route } from '@angular/router';

/** Discounts feature routes — lazy-loaded standalone component. */
export const discountsRoutes: Route[] = [
  {
    path: '',
    title: 'Discounts · Subscript',
    loadComponent: () =>
      import('./discounts-list/discounts-list').then((m) => m.DiscountsList),
  },
];
