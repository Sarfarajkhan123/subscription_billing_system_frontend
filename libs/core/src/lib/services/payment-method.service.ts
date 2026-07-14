import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { PaymentMethod } from '../models';

/**
 * Owns payment-method HTTP + list state.
 *
 * Endpoints wired:
 *   GET    /api/payment-methods/customer/{customerId}
 *   DELETE /api/payment-methods/{id}
 *
 * TODO(dto): POST/PUT (create/update) are intentionally NOT implemented yet —
 * the backend request DTO for those bodies has not been provided. Add them here
 * once PaymentMethodRequest exists (see payment-method.model.ts).
 */
@Injectable({ providedIn: 'root' })
export class PaymentMethodService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/payment-methods`;

  private readonly _methods = signal<PaymentMethod[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly methods = this._methods.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/payment-methods/customer/{customerId}. */
  loadByCustomer(customerId: number): void {
    this._loading.set(true);
    this._error.set(null);

    this.http
      .get<PaymentMethod[]>(`${this.baseUrl}/customer/${customerId}`)
      .subscribe({
        next: (list) => {
          this._methods.set(list);
          this._loading.set(false);
        },
        error: () => {
          this._loading.set(false);
          this._error.set('Could not load payment methods. Please try again.');
        },
      });
  }

  /** DELETE /api/payment-methods/{id}. */
  remove(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.baseUrl}/${id}`)
      .pipe(
        tap(() =>
          this._methods.update((l) => l.filter((m) => m.methodId !== id)),
        ),
      );
  }
}
