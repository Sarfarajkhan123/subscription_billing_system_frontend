import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import {
  PaymentOrderRequest,
  PaymentOrderResponse,
  PaymentRequest,
  PaymentResponse,
  PaymentVerifyRequest,
} from '../models';

/**
 * Owns payment HTTP + history state.
 *
 * Endpoints:
 *   GET  /api/payments                         (finance / it_admin — all)
 *   GET  /api/payments/customer/{customerId}   (own history)
 *   POST /api/payments/order                   (start Razorpay checkout)
 *   POST /api/payments/verify                  (finalize after checkout)
 *   POST /api/payments                         (finance manual record)
 */
@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/payments`;

  private readonly _payments = signal<PaymentResponse[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly payments = this._payments.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/payments/customer/{customerId} — loads history into the signal. */
  loadByCustomer(customerId: number): void {
    this._loading.set(true);
    this._error.set(null);

    this.http
      .get<PaymentResponse[]>(`${this.baseUrl}/customer/${customerId}`)
      .subscribe({
        next: (list) => {
          this._payments.set(list);
          this._loading.set(false);
        },
        error: () => {
          this._loading.set(false);
          this._error.set('Could not load payments. Please try again.');
        },
      });
  }

  /** GET /api/payments — all payments (finance / it_admin). */
  loadAll(): void {
    this._loading.set(true);
    this._error.set(null);

    this.http.get<PaymentResponse[]>(this.baseUrl).subscribe({
      next: (list) => {
        this._payments.set(list);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Could not load payments. Please try again.');
      },
    });
  }

  /** POST /api/payments — record a payment; prepends the result to the history. */
  pay(payload: PaymentRequest): Observable<PaymentResponse> {
    return this.http
      .post<PaymentResponse>(this.baseUrl, payload)
      .pipe(tap((created) => this._payments.update((list) => [created, ...list])));
  }

  /** POST /api/payments/order — start a Razorpay checkout for an invoice. */
  createOrder(payload: PaymentOrderRequest): Observable<PaymentOrderResponse> {
    return this.http.post<PaymentOrderResponse>(`${this.baseUrl}/order`, payload);
  }

  /**
   * POST /api/payments/verify — finalize after Razorpay checkout returns. On
   * success the invoice is marked paid backend-side; prepend to local history.
   */
  verify(payload: PaymentVerifyRequest): Observable<PaymentResponse> {
    return this.http
      .post<PaymentResponse>(`${this.baseUrl}/verify`, payload)
      .pipe(tap((created) => this._payments.update((list) => [created, ...list])));
  }
}
