import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CustomerRequest, CustomerService } from '@subscript-frontend/core';
import { ToastService } from '@subscript-frontend/shared';

/**
 * Profile page. Loads the current customer (GET /api/customers/me) and lets the
 * user edit their own details (PUT /api/customers/me).
 *
 * Only the fields a customer should change are editable. `userId` and `status`
 * are part of CustomerRequest but are preserved from the loaded profile — the
 * user cannot alter them here.
 */
@Component({
  selector: 'app-profile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile {
  private readonly fb = inject(FormBuilder);
  private readonly customers = inject(CustomerService);
  private readonly toast = inject(ToastService);

  /** Signals owned by the service. */
  readonly profile = this.customers.profile;
  readonly loading = this.customers.loading;
  readonly loadError = this.customers.error;

  /** True while a save (PUT) is in flight. */
  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    companyName: ['', [Validators.required, Validators.maxLength(150)]],
    contactPerson: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^[+\d][\d\s-]{6,19}$/)]],
    address: ['', [Validators.maxLength(255)]],
  });

  constructor() {
    this.customers.loadMe();

    // Patch the form whenever the profile signal changes (e.g. after load/save).
    effect(() => {
      const p = this.profile();
      if (p) {
        this.form.reset({
          companyName: p.companyName,
          contactPerson: p.contactPerson,
          email: p.email,
          phone: p.phone,
          address: p.address ?? '',
        });
      }
    });
  }

  retry(): void {
    this.customers.loadMe();
  }

  save(): void {
    const current = this.profile();
    if (!current || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);

    // Preserve userId & status from the loaded profile — not user-editable here.
    const payload: CustomerRequest = {
      userId: current.userId,
      status: current.status,
      ...this.form.getRawValue(),
    };

    this.customers.updateMe(payload).subscribe({
      next: () => {
        this.saving.set(false);
        this.form.markAsPristine();
        this.toast.success('Profile updated successfully.');
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Could not save your profile. Please try again.');
      },
    });
  }
}
