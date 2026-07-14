import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { InvoiceResponse } from '../models';

/**
 * Owns invoice HTTP + list state.
 *
 * Endpoints:
 *   GET /api/invoices/customer/{customerId}
 *   GET /api/invoices/{id}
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
}
