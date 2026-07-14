import { Route } from '@angular/router';

/** Invoices feature routes — list + detail, lazy-loaded standalone components. */
export const invoicesRoutes: Route[] = [
  {
    path: '',
    title: 'Invoices · Subscript',
    loadComponent: () =>
      import('./invoices-list/invoices-list').then((m) => m.InvoicesList),
  },
  {
    path: ':id',
    title: 'Invoice · Subscript',
    loadComponent: () =>
      import('./invoice-detail/invoice-detail').then((m) => m.InvoiceDetail),
  },
];
