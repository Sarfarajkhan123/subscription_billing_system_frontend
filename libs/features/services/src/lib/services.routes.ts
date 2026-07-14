import { Route } from '@angular/router';

/** Services feature routes — list + detail, lazy-loaded standalone components. */
export const servicesRoutes: Route[] = [
  {
    path: '',
    title: 'Services · Subscript',
    loadComponent: () =>
      import('./services-list/services-list').then((m) => m.ServicesList),
  },
  {
    path: ':id',
    title: 'Service details · Subscript',
    loadComponent: () =>
      import('./service-detail/service-detail').then((m) => m.ServiceDetail),
  },
];
