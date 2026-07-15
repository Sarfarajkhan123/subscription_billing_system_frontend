import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { InvoiceResponse } from '../models';

/**
 * Owns invoice HTTP + list state.
 *
 * Endpoints:
 *   GET /api/invoices                         (Finance / IT Admin — all)
 *   GET /api/invoices/customer/{customerId}   (a customer's own)
 *   GET /api/invoices/{id}
 *   PUT /api/invoices/{id}/mark-paid          (Finance / IT Admin)
 */
@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/invoices`;

  private readonly _invoices = signal<InvoiceResponse[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly invoices = this._invoices.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/invoices — all invoices (Finance / IT Admin). */
  loadAll(): void {
    this._loading.set(true);
    this._error.set(null);

    this.http.get<InvoiceResponse[]>(this.baseUrl).subscribe({
      next: (list) => {
        this._invoices.set(list);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
        this._error.set('Could not load invoices. Please try again.');
      },
    });
  }

  /** GET /api/invoices/customer/{customerId} — loads history into the signal. */
  loadByCustomer(customerId: number): void {
    this._loading.set(true);
    this._error.set(null);

    this.http
      .get<InvoiceResponse[]>(`${this.baseUrl}/customer/${customerId}`)
      .subscribe({
        next: (list) => {
          this._invoices.set(list);
          this._loading.set(false);
        },
        error: () => {
          this._loading.set(false);
          this._error.set('Could not load invoices. Please try again.');
        },
      });
  }

  /** GET /api/invoices/{id} — a single invoice. */
  getById(id: number): Observable<InvoiceResponse> {
    return this.http.get<InvoiceResponse>(`${this.baseUrl}/${id}`);
  }

  /** PUT /api/invoices/{id}/mark-paid — Finance/IT Admin; refreshes the list signal. */
  markPaid(id: number): Observable<InvoiceResponse> {
    return this.http
      .put<InvoiceResponse>(`${this.baseUrl}/${id}/mark-paid`, {})
      .pipe(
        tap((updated) =>
          this._invoices.update((l) =>
            l.map((i) => (i.invoiceId === id ? updated : i)),
          ),
        ),
      );
  }
}
