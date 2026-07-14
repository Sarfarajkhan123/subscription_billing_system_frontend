import { Route } from '@angular/router';

/** Audit logs feature routes — lazy-loaded standalone component. */
export const auditLogsRoutes: Route[] = [
  {
    path: '',
    title: 'Audit Logs · Subscript',
    loadComponent: () => import('./audit-logs/audit-logs').then((m) => m.AuditLogs),
  },
];
