import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import {
  SupportTicketService,
  TicketCategory,
  TicketPriority,
} from '@subscript-frontend/core';
import { ToastService } from '@subscript-frontend/shared';

export interface TicketCreateDialogData {
  customerId: number;
}

const CATEGORIES: TicketCategory[] = ['billing', 'subscription', 'technical', 'general'];
const PRIORITIES: TicketPriority[] = ['low', 'medium', 'high', 'urgent'];

/** Create a support ticket (POST /api/tickets?customerId=). */
@Component({
  selector: 'app-ticket-create-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './ticket-create-dialog.html',
  styleUrl: './ticket-create-dialog.scss',
})
export class TicketCreateDialog {
  private readonly data = inject<TicketCreateDialogData>(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(SupportTicketService);
  private readonly ref = inject(MatDialogRef<TicketCreateDialog>);
  private readonly toast = inject(ToastService);

  readonly categories = CATEGORIES;
  readonly priorities = PRIORITIES;
  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    subject: ['', [Validators.required, Validators.maxLength(255)]],
    description: ['', [Validators.required, Validators.maxLength(2000)]],
    category: ['general' as TicketCategory, [Validators.required]],
    priority: ['medium' as TicketPriority, [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.service.create(this.data.customerId, this.form.getRawValue()).subscribe({
      next: (t) => {
        this.saving.set(false);
        this.toast.success(`Ticket ${t.ticketNumber} created.`);
        this.ref.close(true);
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Could not create the ticket. Please try again.');
      },
    });
  }
}
