import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { PlanWriteRequest, SubscriptionPlan } from '../models';

/**
 * Owns subscription-plan catalog HTTP + list state.
 *
 * Endpoints:
 *   GET    /api/plans
 *   GET    /api/plans/service/{serviceId}
 *   POST   /api/plans?serviceId={serviceId}  (create; body: SubscriptionPlan entity)
 *   PUT    /api/plans/{id}                    (update; body: SubscriptionPlan entity)
 *   DELETE /api/plans/{id}
 *
 * NOTE: the real backend @PostMapping binds serviceId as a @RequestParam (query
 * param), confirmed against SubscriptionPlanControllerImpl.createPlan.
 */
@Injectable({ providedIn: 'root' })
export class SubscriptionPlanService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/plans`;

  private readonly _plans = signal<SubscriptionPlan[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly plans = this._plans.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/plans — all plans. */
  loadPlans(): void {
    this.fetch(this.baseUrl);
  }

  /** GET /api/plans/service/{serviceId} — plans for one service. */
  loadPlansByService(serviceId: number): void {
    this.fetch(`${this.baseUrl}/service/${serviceId}`);
  }

  /** GET /api/plans/service/{serviceId} as an observable (no shared state). */
  getPlansByService(serviceId: number): Observable<SubscriptionPlan[]> {
    return this.http.get<SubscriptionPlan[]>(
      `${this.baseUrl}/service/${serviceId}`,
    );
  }

  /** POST /api/plans?serviceId={serviceId} — create; prepends to the list signal. */
  create(serviceId: number, payload: PlanWriteRequest): Observable<SubscriptionPlan> {
    return this.http
      .post<SubscriptionPlan>(this.baseUrl, payload, {
        params: { serviceId },
      })
      .pipe(tap((created) => this._plans.update((l) => [created, ...l])));
  }

  /** PUT /api/plans/{id} — update; replaces the item in the list signal. */
  update(id: number, payload: PlanWriteRequest): Observable<SubscriptionPlan> {
    return this.http
      .put<SubscriptionPlan>(`${this.baseUrl}/${id}`, payload)
      .pipe(
        tap((updated) =>
          this._plans.update((l) =>
            l.map((p) => (p.planId === id ? updated : p)),
          ),
        ),
      );
  }

  /** DELETE /api/plans/{id} — remove from the list signal. */
  remove(id: number): Observable<unknown> {
    return this.http
      .delete(`${this.baseUrl}/${id}`, { responseType: 'text' })
      .pipe(tap(() => this._plans.update((l) => l.filter((p) => p.planId !== id))));
  }

  private fetch(url: string): void {
    this._loading.set(true);
    this._error.set(null);

    this.http.get<SubscriptionPlan[]>(url).subscribe({
      next: (list) => {
        this._plans.set(list);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Could not load plans. Please try again.');
      },
    });
  }
}
