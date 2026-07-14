import { Route } from '@angular/router';

/** Support tickets feature routes — lazy-loaded standalone component. */
export const supportRoutes: Route[] = [
  {
    path: '',
    title: 'Support Tickets · Subscript',
    loadComponent: () =>
      import('./tickets-list/tickets-list').then((m) => m.TicketsList),
  },
];
