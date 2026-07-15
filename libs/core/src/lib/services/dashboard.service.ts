import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { DashboardResponse } from '../models';

/**
 * Owns the dashboard overview metrics HTTP + state.
 *
 * Endpoint:
 *   GET /api/dashboard   (Finance / IT Admin — computed server-side)
 */
@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/dashboard`;

  private readonly _overview = signal<DashboardResponse | null>(null);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly overview = this._overview.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/dashboard — loads the overview metrics into the signal. */
  loadOverview(): void {
    this._loading.set(true);
    this._error.set(null);

    this.http.get<DashboardResponse>(this.baseUrl).subscribe({
      next: (metrics) => {
        this._overview.set(metrics);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Could not load dashboard metrics. Please try again.');
      },
    });
  }
}
