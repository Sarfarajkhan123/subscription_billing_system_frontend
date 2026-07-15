import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import {
  UsageDataRequest,
  UsageDataResponse,
  UsageSummaryResponse,
} from '../models';

/**
 * Owns usage HTTP + list state for a subscription.
 *
 * Endpoints:
 *   GET    /api/usage/subscription/{subscriptionId}
 *   POST   /api/usage/record                          (owner customer / it_admin)
 *   DELETE /api/usage/subscription/{subscriptionId}   (reset — owner / it_admin)
 */
@Injectable({ providedIn: 'root' })
export class UsageService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/usage`;

  private readonly _usage = signal<UsageDataResponse[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);
  private readonly _summary = signal<UsageSummaryResponse | null>(null);

  readonly usage = this._usage.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  /** Backend-computed meter summary for the selected subscription. */
  readonly summary = this._summary.asReadonly();

  /** GET /api/usage/subscription/{subscriptionId}. */
  loadBySubscription(subscriptionId: number): void {
    this._loading.set(true);
    this._error.set(null);
    this._usage.set([]);

    this.http
      .get<UsageDataResponse[]>(`${this.baseUrl}/subscription/${subscriptionId}`)
      .subscribe({
        next: (list) => {
          this._usage.set(list);
          this._loading.set(false);
        },
        error: () => {
          this._loading.set(false);
          this._error.set('Could not load usage data. Please try again.');
        },
      });
  }

  /**
   * POST /api/usage/record — records one usage entry via the existing backend
   * service (billing/overage stays server-side). Callers reload afterwards.
   */
  record(request: UsageDataRequest): Observable<UsageDataResponse> {
    return this.http.post<UsageDataResponse>(`${this.baseUrl}/record`, request);
  }

  /** DELETE /api/usage/subscription/{id} — resets all usage for a subscription. */
  reset(subscriptionId: number): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/subscription/${subscriptionId}`, {
      responseType: 'text',
    });
  }

  /**
   * GET /api/usage/subscription/{id}/summary — backend-computed meter metrics
   * (limit / remaining / % / overage) for the selected subscription.
   */
  loadSummary(subscriptionId: number): void {
    this.http
      .get<UsageSummaryResponse>(`${this.baseUrl}/subscription/${subscriptionId}/summary`)
      .subscribe({
        next: (summary) => this._summary.set(summary),
        error: () => this._summary.set(null),
      });
  }

  /** Clear the current usage (e.g. when no subscription is selected). */
  clear(): void {
    this._usage.set([]);
    this._summary.set(null);
    this._error.set(null);
  }
}
