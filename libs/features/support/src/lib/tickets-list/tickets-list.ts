import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService, SupportTicketService } from '@subscript-frontend/core';
import { TableColumn, UiTable } from '@subscript-frontend/shared';
import { TicketCreateDialog } from '../ticket-create-dialog/ticket-create-dialog';
import { TicketDetailDialog } from '../ticket-detail-dialog/ticket-detail-dialog';

/** Flattened row for the table. */
interface TicketRow {
  ticketId: number;
  subject: string;
  status: string;
  createdAt: string;
}

/**
 * Support Tickets. A CUSTOMER sees only their OWN tickets and can create one;
 * SUPPORT / IT_ADMIN see ALL tickets and can update status. Route is gated to
 * customer / support / it_admin (Finance & Product have no menu, route, or API).
 */
@Component({
  selector: 'app-tickets-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule, UiTable],
  templateUrl: './tickets-list.html',
  styleUrl: './tickets-list.scss',
})
export class TicketsList {
  private readonly service = inject(SupportTicketService);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);

  /** SUPPORT / IT_ADMIN manage all tickets; CUSTOMER only their own. */
  readonly isStaff = computed(
    () => this.auth.role() === 'support' || this.auth.role() === 'it_admin',
  );
  readonly canCreate = computed(() => this.auth.role() === 'customer');

  readonly loading = this.service.loading;
  readonly error = this.service.error;

  readonly columns: TableColumn<TicketRow>[] = [
    { key: 'ticketId', header: 'Ticket #' },
    { key: 'subject', header: 'Subject' },
    { key: 'status', header: 'Status', type: 'badge' },
    { key: 'createdAt', header: 'Created', type: 'date' },
  ];

  readonly rows = computed<TicketRow[]>(() =>
    this.service.tickets().map((t) => ({
      ticketId: t.ticketId,
      subject: t.subject,
      status: t.status,
      createdAt: t.createdAt,
    })),
  );

  constructor() {
    this.reload();
  }

  private reload(): void {
    if (this.isStaff()) {
      this.service.loadAll();
    } else {
      this.service.loadMine();
    }
  }

  retry(): void {
    this.reload();
  }

  create(): void {
    if (!this.canCreate()) {
      return;
    }
    this.dialog.open(TicketCreateDialog, { width: '520px', autoFocus: false });
  }

  open(row: TicketRow): void {
    const ticket = this.service.tickets().find((t) => t.ticketId === row.ticketId);
    if (ticket) {
      this.dialog.open(TicketDetailDialog, {
        width: '560px',
        autoFocus: false,
        data: { ticket, canManage: this.isStaff() },
      });
    }
  }
}
