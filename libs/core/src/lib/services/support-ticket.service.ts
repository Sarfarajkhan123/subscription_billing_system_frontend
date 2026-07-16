import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { APP_ENVIRONMENT } from '../config/app-environment';
import { CreateTicketRequest, SupportTicket, TicketStatus } from '../models';

/**
 * Owns support-ticket HTTP + list state.
 *
 * Backend controller: /api/support/tickets
 *   POST /api/support/tickets              (CUSTOMER — identity from JWT)
 *   GET  /api/support/tickets/my           (CUSTOMER — own tickets)
 *   GET  /api/support/tickets              (SUPPORT / IT_ADMIN — all tickets)
 *   GET  /api/support/tickets/{id}         (own for customer, any for staff)
 *   PUT  /api/support/tickets/{id}/status  (SUPPORT / IT_ADMIN)
 */
@Injectable({ providedIn: 'root' })
export class SupportTicketService {
  private readonly http = inject(HttpClient);
  private readonly env = inject(APP_ENVIRONMENT);
  private readonly baseUrl = `${this.env.apiUrl}/support/tickets`;

  private readonly _tickets = signal<SupportTicket[]>([]);
  private readonly _loading = signal(false);
  private readonly _error = signal<string | null>(null);

  readonly tickets = this._tickets.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();

  /** GET /api/support/tickets/my — the signed-in customer's own tickets. */
  loadMine(): void {
    this.load(`${this.baseUrl}/my`, 'Could not load your tickets. Please try again.');
  }

  /** GET /api/support/tickets — all tickets (SUPPORT / IT_ADMIN). */
  loadAll(): void {
    this.load(this.baseUrl, 'Could not load tickets. Please try again.');
  }

  private load(url: string, errorMsg: string): void {
    this._loading.set(true);
    this._error.set(null);
    this.http.get<SupportTicket[]>(url).subscribe({
      next: (list) => {
        this._tickets.set(list);
        this._loading.set(false);
      },
      error: () => {
        this._loading.set(false);
        this._error.set(errorMsg);
      },
    });
  }

  /** POST /api/support/tickets — customer opens a ticket (identity from JWT). */
  create(payload: CreateTicketRequest): Observable<SupportTicket> {
    return this.http
      .post<SupportTicket>(this.baseUrl, payload)
      .pipe(tap((created) => this._tickets.update((l) => [created, ...l])));
  }

  /** PUT /api/support/tickets/{id}/status — SUPPORT / IT_ADMIN update status. */
  updateStatus(id: number, status: TicketStatus): Observable<SupportTicket> {
    return this.http
      .put<SupportTicket>(`${this.baseUrl}/${id}/status`, { status })
      .pipe(tap((updated) => this.upsert(updated)));
  }

  private upsert(ticket: SupportTicket): void {
    this._tickets.update((list) =>
      list.map((t) => (t.ticketId === ticket.ticketId ? ticket : t)),
    );
  }
}
