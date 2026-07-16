import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SupportTicketService } from '@subscript-frontend/core';
import { ToastService } from '@subscript-frontend/shared';

/** Create a support ticket (POST /api/support/tickets; identity from JWT). */
@Component({
  selector: 'app-ticket-create-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './ticket-create-dialog.html',
  styleUrl: './ticket-create-dialog.scss',
})
export class TicketCreateDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(SupportTicketService);
  private readonly ref = inject(MatDialogRef<TicketCreateDialog>);
  private readonly toast = inject(ToastService);

  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    subject: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', [Validators.required, Validators.maxLength(2000)]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.service.create(this.form.getRawValue()).subscribe({
      next: (t) => {
        this.saving.set(false);
        this.toast.success(`Ticket #${t.ticketId} created.`);
        this.ref.close(true);
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Could not create the ticket. Please try again.');
      },
    });
  }
}
