import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { CreateTicketRequest, SupportTicket } from '../models';

/**
 * Owns support-ticket HTTP + list state.
 *
 * Base path is /api/tickets (the real controller mapping; the spec's
 * /api/support-tickets was incorrect).
 *
 * Endpoints:
 *   GET  /api/tickets/customer/{customerId}
 *   POST /api/tickets?customerId={id}
 *   PUT  /api/tickets/{id}/resolve
 *   PUT  /api/tickets/{id}/close
 *   PUT  /api/tickets/{id}            (full update)
 */
@Injectable({ providedIn: 'root' })
export class SupportTicketService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/tickets`;

  private readonly _tickets = signal<SupportTicket[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly tickets = this._tickets.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/tickets/customer/{customerId}. */
  loadByCustomer(customerId: number): void {
    this._loading.set(true);
    this._error.set(null);

    this.http
      .get<SupportTicket[]>(`${this.baseUrl}/customer/${customerId}`)
      .subscribe({
        next: (list) => {
          this._tickets.set(list);
          this._loading.set(false);
        },
        error: () => {
          this._loading.set(false);
          this._error.set('Could not load your tickets. Please try again.');
        },
      });
  }

  /** POST /api/tickets?customerId={id}. */
  create(customerId: number, payload: CreateTicketRequest): Observable<SupportTicket> {
    const params = new HttpParams().set('customerId', customerId);
    return this.http
      .post<SupportTicket>(this.baseUrl, payload, { params })
      .pipe(tap((created) => this._tickets.update((l) => [created, ...l])));
  }

  /** PUT /api/tickets/{id}/resolve. */
  resolve(id: number): Observable<SupportTicket> {
    return this.http
      .put<SupportTicket>(`${this.baseUrl}/${id}/resolve`, {})
      .pipe(tap((updated) => this.upsert(updated)));
  }

  /** PUT /api/tickets/{id}/close. */
  close(id: number): Observable<SupportTicket> {
    return this.http
      .put<SupportTicket>(`${this.baseUrl}/${id}/close`, {})
      .pipe(tap((updated) => this.upsert(updated)));
  }

  private upsert(ticket: SupportTicket): void {
    this._tickets.update((list) =>
      list.map((t) => (t.ticketId === ticket.ticketId ? ticket : t)),
    );
  }
}
