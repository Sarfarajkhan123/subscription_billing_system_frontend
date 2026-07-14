import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { EmployeeService } from '@subscript-frontend/core';
import { ToastService } from '@subscript-frontend/shared';

export interface ResetPasswordDialogData {
  userId: number;
  name: string;
}

/** Reset a user's password (PUT /api/admin/users/{id}/reset-password). */
@Component({
  selector: 'app-reset-password-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <h2 mat-dialog-title>Reset password</h2>
    <mat-dialog-content>
      <p class="reset-name">{{ data.name }}</p>
      <mat-form-field appearance="outline" style="width: 100%">
        <mat-label>New password</mat-label>
        <input matInput [type]="hide() ? 'password' : 'text'" [formControl]="control" />
        <button type="button" mat-icon-button matSuffix (click)="hide.set(!hide())" aria-label="Toggle password">
          <mat-icon>{{ hide() ? 'visibility_off' : 'visibility' }}</mat-icon>
        </button>
        @if (control.hasError('required') && control.touched) {
          <mat-error>Password is required</mat-error>
        }
        @if (control.hasError('minlength') && control.touched) {
          <mat-error>At least 6 characters</mat-error>
        }
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button color="primary" [disabled]="saving()" (click)="submit()">
        @if (saving()) {
          <mat-progress-spinner diameter="20" mode="indeterminate" />
        } @else {
          <span>Reset</span>
        }
      </button>
    </mat-dialog-actions>
  `,
  styles: [`.reset-name { font-weight: 600; margin: 0 0 12px; }`],
})
export class ResetPasswordDialog {
  readonly data = inject<ResetPasswordDialogData>(MAT_DIALOG_DATA);
  private readonly service = inject(EmployeeService);
  private readonly ref = inject(MatDialogRef<ResetPasswordDialog>);
  private readonly toast = inject(ToastService);

  readonly saving = signal(false);
  readonly hide = signal(true);
  readonly control = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(6)],
  });

  submit(): void {
    if (this.control.invalid) {
      this.control.markAsTouched();
      return;
    }
    this.saving.set(true);
    this.service.resetPassword(this.data.userId, { newPassword: this.control.value }).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success('Password reset.');
        this.ref.close(true);
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Could not reset the password. Please try again.');
      },
    });
  }
}
