import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { Discount, DiscountWriteRequest } from '../models';

/**
 * Owns discount/coupon HTTP + list state (promotional pricing).
 *
 * Endpoints (confirmed from DiscountControllerImpl @RequestMapping):
 *   GET    /api/discounts
 *   GET    /api/discounts/{id}
 *   GET    /api/discounts/validate/{code}
 *   POST   /api/discounts               (body: Discount entity)
 *   PUT    /api/discounts/{id}          (body: Discount entity)
 *   PUT    /api/discounts/{id}/deactivate
 *   DELETE /api/discounts/{id}
 */
@Injectable({ providedIn: 'root' })
export class DiscountService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/discounts`;

  private readonly _discounts = signal<Discount[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly discounts = this._discounts.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/discounts. */
  loadAll(): void {
    this._loading.set(true);
    this._error.set(null);
    this.http.get<Discount[]>(this.baseUrl).subscribe({
      next: (list) => {
        this._discounts.set(list);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Could not load discounts. Please try again.');
      },
    });
  }

  /** POST /api/discounts. */
  create(payload: DiscountWriteRequest): Observable<Discount> {
    return this.http
      .post<Discount>(this.baseUrl, payload)
      .pipe(tap((created) => this._discounts.update((l) => [created, ...l])));
  }

  /** PUT /api/discounts/{id}. */
  update(id: number, payload: DiscountWriteRequest): Observable<Discount> {
    return this.http
      .put<Discount>(`${this.baseUrl}/${id}`, payload)
      .pipe(tap((updated) => this.upsert(updated)));
  }

  /** PUT /api/discounts/{id}/activate. */
  activate(id: number): Observable<Discount> {
    return this.http
      .put<Discount>(`${this.baseUrl}/${id}/activate`, {})
      .pipe(tap((updated) => this.upsert(updated)));
  }

  /** PUT /api/discounts/{id}/deactivate. */
  deactivate(id: number): Observable<Discount> {
    return this.http
      .put<Discount>(`${this.baseUrl}/${id}/deactivate`, {})
      .pipe(tap((updated) => this.upsert(updated)));
  }

  /** DELETE /api/discounts/{id}. */
  remove(id: number): Observable<unknown> {
    return this.http
      .delete(`${this.baseUrl}/${id}`, { responseType: 'text' })
      .pipe(tap(() => this._discounts.update((l) => l.filter((d) => d.discountId !== id))));
  }

  /** GET /api/discounts/validate/{code}. */
  validate(code: string): Observable<Discount> {
    return this.http.get<Discount>(`${this.baseUrl}/validate/${encodeURIComponent(code)}`);
  }

  private upsert(discount: Discount): void {
    this._discounts.update((l) =>
      l.map((d) => (d.discountId === discount.discountId ? discount : d)),
    );
  }
}
