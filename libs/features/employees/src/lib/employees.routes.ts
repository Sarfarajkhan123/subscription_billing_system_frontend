import { Route } from '@angular/router';

/** Employees feature routes — lazy-loaded standalone component. */
export const employeesRoutes: Route[] = [
  {
    path: '',
    title: 'Employees · Subscript',
    loadComponent: () =>
      import('./employees-list/employees-list').then((m) => m.EmployeesList),
  },
];
