import { Route } from '@angular/router';

/** Payments feature routes — lazy-loaded standalone component. */
export const paymentsRoutes: Route[] = [
  {
    path: '',
    title: 'Payments · Subscript',
    loadComponent: () =>
      import('./payments-list/payments-list').then((m) => m.PaymentsList),
  },
  {
    path: 'methods',
    title: 'Payment methods · Subscript',
    loadComponent: () =>
      import('./payment-methods/payment-methods').then((m) => m.PaymentMethods),
  },
];
