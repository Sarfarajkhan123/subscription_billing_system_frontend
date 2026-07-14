import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { EmployeeService, UserRole } from '@subscript-frontend/core';
import { ToastService } from '@subscript-frontend/shared';

/**
 * Roles an admin can assign to an employee. `customer` is excluded — customers
 * self-register and are not created here.
 */
const EMPLOYEE_ROLES: { value: UserRole; label: string }[] = [
  { value: 'finance', label: 'Finance' },
  { value: 'support', label: 'Support' },
  { value: 'product', label: 'Product' },
  { value: 'it_admin', label: 'IT Admin' },
];

/** Create an employee (POST /api/admin/users). */
@Component({
  selector: 'app-employee-create-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './employee-create-dialog.html',
  styleUrl: './employee-create-dialog.scss',
})
export class EmployeeCreateDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(EmployeeService);
  private readonly ref = inject(MatDialogRef<EmployeeCreateDialog>);
  private readonly toast = inject(ToastService);

  readonly roles = EMPLOYEE_ROLES;
  readonly saving = signal(false);
  readonly hidePassword = signal(true);

  readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+\d][\d\s-]{6,19}$/)]],
    role: ['finance' as UserRole, [Validators.required]],
  });

  togglePassword(): void {
    this.hidePassword.update((v) => !v);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    this.service.create(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.saving.set(false);
        this.toast.success(`Employee ${res.email} created.`);
        this.ref.close(true);
      },
      error: (err) => {
        this.saving.set(false);
        const status = (err as { status?: number })?.status;
        this.toast.error(
          status === 409
            ? 'An account with this email already exists.'
            : 'Could not create the employee. Please try again.',
        );
      },
    });
  }
}
