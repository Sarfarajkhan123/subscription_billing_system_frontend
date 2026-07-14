import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CustomerService, SupportTicketService } from '@subscript-frontend/core';
import { TableColumn, UiTable } from '@subscript-frontend/shared';
import { TicketCreateDialog } from '../ticket-create-dialog/ticket-create-dialog';
import { TicketDetailDialog } from '../ticket-detail-dialog/ticket-detail-dialog';

/** Flattened row for the table. */
interface TicketRow {
  ticketId: number;
  ticketNumber: string;
  subject: string;
  category: string;
  priority: string;
  status: string;
  createdAt: string;
}

/**
 * Support Tickets — the customer's tickets with create + resolve/close actions.
 * Gated to customer / support / it_admin. Uses /api/tickets.
 */
@Component({
  selector: 'app-tickets-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule, UiTable],
  templateUrl: './tickets-list.html',
  styleUrl: './tickets-list.scss',
})
export class TicketsList {
  private readonly customers = inject(CustomerService);
  private readonly service = inject(SupportTicketService);
  private readonly dialog = inject(MatDialog);

  private readonly customerId = signal<number | null>(null);

  readonly loading = this.service.loading;
  readonly error = this.service.error;

  readonly columns: TableColumn<TicketRow>[] = [
    { key: 'ticketNumber', header: 'Ticket' },
    { key: 'subject', header: 'Subject' },
    { key: 'category', header: 'Category', type: 'badge' },
    { key: 'priority', header: 'Priority', type: 'badge' },
    { key: 'status', header: 'Status', type: 'badge' },
    { key: 'createdAt', header: 'Created', type: 'date' },
  ];

  readonly rows = computed<TicketRow[]>(() =>
    this.service.tickets().map((t) => ({
      ticketId: t.ticketId,
      ticketNumber: t.ticketNumber,
      subject: t.subject,
      category: t.category,
      priority: t.priority,
      status: t.status,
      createdAt: t.createdAt,
    })),
  );

  constructor() {
    this.customers.loadMe();
    effect(() => {
      const profile = this.customers.profile();
      if (profile && this.customerId() !== profile.customerId) {
        this.customerId.set(profile.customerId);
        this.service.loadByCustomer(profile.customerId);
      }
    });
  }

  retry(): void {
    const id = this.customerId();
    if (id) {
      this.service.loadByCustomer(id);
    } else {
      this.customers.loadMe();
    }
  }

  create(): void {
    const id = this.customerId();
    if (id == null) {
      return;
    }
    this.dialog.open(TicketCreateDialog, {
      width: '520px',
      autoFocus: false,
      data: { customerId: id },
    });
  }

  open(row: TicketRow): void {
    const ticket = this.service.tickets().find((t) => t.ticketId === row.ticketId);
    if (ticket) {
      this.dialog.open(TicketDetailDialog, {
        width: '560px',
        autoFocus: false,
        data: { ticket },
      });
    }
  }
}
