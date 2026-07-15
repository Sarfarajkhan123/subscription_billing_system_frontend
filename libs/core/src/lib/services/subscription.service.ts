import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { SubscriptionResponse, TrialStatusResponse } from '../models';

/**
 * Owns subscription HTTP + the current customer's subscription list state.
 *
 * Endpoints:
 *   POST /api/subscriptions
 *   GET  /api/subscriptions/customer/{customerId}
 *   PUT  /api/subscriptions/{id}/upgrade
 *   PUT  /api/subscriptions/{id}/cancel
 *   GET  /api/subscriptions/{id}/trial-status
 */
@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/subscriptions`;

  private readonly _subscriptions = signal<SubscriptionResponse[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly subscriptions = this._subscriptions.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/subscriptions/customer/{customerId} — loads list into the signal. */
  loadByCustomer(customerId: number): void {
    this._loading.set(true);
    this._error.set(null);

    this.http
      .get<SubscriptionResponse[]>(`${this.baseUrl}/customer/${customerId}`)
      .subscribe({
        next: (list) => {
          this._subscriptions.set(list);
          this._loading.set(false);
        },
        error: () => {
          this._loading.set(false);
          this._error.set('Could not load your subscriptions. Please try again.');
        },
      });
  }

  /**
   * POST /api/subscriptions?customerId&planId&couponCode — subscribe to a plan.
   * The backend binds customerId/planId/couponCode as query params (couponCode is
   * optional). Ownership is enforced server-side from the JWT.
   */
  subscribe(
    customerId: number,
    planId: number,
    couponCode?: string,
  ): Observable<SubscriptionResponse> {
    let params = new HttpParams()
      .set('customerId', customerId)
      .set('planId', planId);
    const code = couponCode?.trim();
    if (code) {
      params = params.set('couponCode', code);
    }
    return this.http
      .post<SubscriptionResponse>(this.baseUrl, null, { params })
      .pipe(tap((created) => this.upsert(created)));
  }

  /** PUT /api/subscriptions/{id}/cancel — cancels a subscription. */
  cancel(id: number): Observable<SubscriptionResponse> {
    return this.http
      .put<SubscriptionResponse>(`${this.baseUrl}/${id}/cancel`, {})
      .pipe(tap((updated) => this.upsert(updated)));
  }

  /**
   * PUT /api/subscriptions/{id}/upgrade — change plan.
   * `newPlanId` is sent as a query param (no UpgradeRequest DTO exists on the
   * backend). If the restimpl expects a body instead, change this one call.
   */
  upgrade(id: number, newPlanId: number): Observable<SubscriptionResponse> {
    const params = new HttpParams().set('newPlanId', newPlanId);
    return this.http
      .put<SubscriptionResponse>(`${this.baseUrl}/${id}/upgrade`, {}, { params })
      .pipe(tap((updated) => this.upsert(updated)));
  }

  /** GET /api/subscriptions/{id}/trial-status. */
  getTrialStatus(id: number): Observable<TrialStatusResponse> {
    return this.http.get<TrialStatusResponse>(`${this.baseUrl}/${id}/trial-status`);
  }

  /** Insert or replace a subscription in the local list signal. */
  private upsert(sub: SubscriptionResponse): void {
    this._subscriptions.update((list) => {
      const idx = list.findIndex((s) => s.subscriptionId === sub.subscriptionId);
      if (idx === -1) {
        return [sub, ...list];
      }
      const copy = [...list];
      copy[idx] = sub;
      return copy;
    });
  }
}
