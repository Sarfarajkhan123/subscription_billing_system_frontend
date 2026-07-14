import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SupportTicket, SupportTicketService } from '@subscript-frontend/core';
import { StatusBadge, ToastService } from '@subscript-frontend/shared';

export interface TicketDetailDialogData {
  ticket: SupportTicket;
}

/** View a ticket and resolve/close it. */
@Component({
  selector: 'app-ticket-detail-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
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
  readonly busy = signal(false);

  canResolve(): boolean {
    const s = this.ticket().status;
    return s === 'open' || s === 'in_progress';
  }
  canClose(): boolean {
    return this.ticket().status !== 'closed';
  }

  resolve(): void {
    this.busy.set(true);
    this.service.resolve(this.ticket().ticketId).subscribe({
      next: (t) => {
        this.busy.set(false);
        this.ticket.set(t);
        this.toast.success('Ticket resolved.');
      },
      error: () => {
        this.busy.set(false);
        this.toast.error('Could not resolve the ticket.');
      },
    });
  }

  close(): void {
    this.busy.set(true);
    this.service.close(this.ticket().ticketId).subscribe({
      next: (t) => {
        this.busy.set(false);
        this.ticket.set(t);
        this.toast.success('Ticket closed.');
      },
      error: () => {
        this.busy.set(false);
        this.toast.error('Could not close the ticket.');
      },
    });
  }
}
