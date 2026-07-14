import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EmployeeService } from '@subscript-frontend/core';
import { ToastService } from '@subscript-frontend/shared';

export interface StatusDialogData {
  userId: number;
  name: string;
  status: string;
}

/**
 * Change a user's status (PUT /api/admin/users/{id}/status).
 *
 * TODO(enum): the User.Status enum has not been provided, so the exact allowed
 * values are unknown. Rather than invent them, this uses a free-text field.
 * Once User.Status is supplied, replace this input with a <mat-select> whose
 * options are the real enum values.
 */
@Component({
  selector: 'app-status-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <h2 mat-dialog-title>Change status</h2>
    <mat-dialog-content>
      <p class="status-name">{{ data.name }}</p>
      <mat-form-field appearance="outline" style="width: 100%">
        <mat-label>Status</mat-label>
        <input matInput [formControl]="control" />
        <mat-hint>Must match a backend User.Status value.</mat-hint>
        @if (control.hasError('required') && control.touched) {
          <mat-error>Status is required</mat-error>
        }
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button color="primary" [disabled]="saving()" (click)="submit()">
        @if (saving()) {
          <mat-progress-spinner diameter="20" mode="indeterminate" />
        } @else {
          <span>Save</span>
        }
      </button>
    </mat-dialog-actions>
  `,
  styles: [`.status-name { font-weight: 600; margin: 0 0 12px; }`],
})
export class StatusDialog {
  readonly data = inject<StatusDialogData>(MAT_DIALOG_DATA);
  private readonly service = inject(EmployeeService);
  private readonly ref = inject(MatDialogRef<StatusDialog>);
  private readonly toast = inject(ToastService);

  readonly saving = signal(false);
  readonly control = new FormControl(this.data.status, {
    nonNullable: true,
    validators: [Validators.required],
  });

  submit(): void {
    if (this.control.invalid) {
      this.control.markAsTouched();
      return;
    }
    this.saving.set(true);
    this.service.updateStatus(this.data.userId, { status: this.control.value }).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success('Status updated.');
        this.ref.close(true);
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Could not update status. Please try again.');
      },
    });
  }
}
