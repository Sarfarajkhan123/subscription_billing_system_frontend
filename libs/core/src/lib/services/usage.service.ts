import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { UsageDataResponse } from '../models';

/**
 * Owns usage HTTP + list state for a subscription.
 *
 * Endpoint:
 *   GET /api/usage/subscription/{subscriptionId}
 */
@Injectable({ providedIn: 'root' })
export class UsageService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/usage`;

  private readonly _usage = signal<UsageDataResponse[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly usage = this._usage.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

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

  /** Clear the current usage (e.g. when no subscription is selected). */
  clear(): void {
    this._usage.set([]);
    this._error.set(null);
  }
}
