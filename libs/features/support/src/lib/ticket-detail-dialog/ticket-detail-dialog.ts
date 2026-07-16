import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import {
  SupportTicket,
  SupportTicketService,
  TicketStatus,
} from '@subscript-frontend/core';
import { StatusBadge, ToastService } from '@subscript-frontend/shared';

export interface TicketDetailDialogData {
  ticket: SupportTicket;
  /** SUPPORT / IT_ADMIN may change status; a customer is view-only. */
  canManage: boolean;
}

const STATUSES: TicketStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

/** View a ticket; SUPPORT / IT_ADMIN can update its status. */
@Component({
  selector: 'app-ticket-detail-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    StatusBadge,
  ],
  templateUrl: './ticket-detail-dialog.html',
  styleUrl: './ticket-detail-dialog.scss',
})
export class TicketDetailDialog {
  private readonly data = inject<TicketDetailDialogData>(MAT_DIALOG_DATA);
  private readonly service = inject(SupportTicketService);
  private readonly toast = inject(ToastService);

  readonly ticket = signal<SupportTicket>(this.data.ticket);
  readonly canManage = this.data.canManage;
  readonly statuses = STATUSES;
  readonly busy = signal(false);

  updateStatus(status: TicketStatus): void {
    if (!this.canManage || status === this.ticket().status) {
      return;
    }
    this.busy.set(true);
    this.service.updateStatus(this.ticket().ticketId, status).subscribe({
      next: (t) => {
        this.busy.set(false);
        this.ticket.set(t);
        this.toast.success(`Status updated to ${status}.`);
      },
      error: () => {
        this.busy.set(false);
        this.toast.error('Could not update the ticket status.');
      },
    });
  }
}
