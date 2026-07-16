import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { ReportSummary } from '../models';

/**
 * Owns the Reports summary HTTP + state. The JWT is attached automatically by
 * the app-wide auth interceptor.
 *
 * Endpoint:
 *   GET /api/reports/summary   (Finance / IT Admin — 403 for other roles)
 */
@Injectable({ providedIn: 'root' })
export class ReportsService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/reports`;

  private readonly _summary = signal<ReportSummary | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly summary = this._summary.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/reports/summary — loads the report summary into the signal. */
  loadSummary(): void {
    this._loading.set(true);
    this._error.set(null);

    this.http.get<ReportSummary>(`${this.baseUrl}/summary`).subscribe({
      next: (summary) => {
        this._summary.set(summary);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Could not load reports. Please try again.');
      },
    });
  }
}
