import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { AuditLog } from '../models';

/**
 * Owns audit-log HTTP + list state.
 *
 * Endpoints:
 *   GET /api/audit-logs               (all, newest first)
 *   GET /api/audit-logs/user/{userId}
 *   GET /api/audit-logs/{id}
 *
 * The backend applies no filtering on the list endpoint, so search/filter is
 * done client-side over the loaded list.
 */
@Injectable({ providedIn: 'root' })
export class AuditLogService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/audit-logs`;

  private readonly _logs = signal<AuditLog[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly logs = this._logs.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/audit-logs — all logs, newest first. */
  loadAll(): void {
    this._loading.set(true);
    this._error.set(null);

    this.http.get<AuditLog[]>(this.baseUrl).subscribe({
      next: (list) => {
        this._logs.set(list);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Could not load audit logs. Please try again.');
      },
    });
  }
}
