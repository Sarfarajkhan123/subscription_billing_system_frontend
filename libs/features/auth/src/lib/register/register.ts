import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '@subscript-frontend/core';
import { ToastService } from '@subscript-frontend/shared';

/**
 * Register page — CUSTOMER self-registration only. There is deliberately no
 * role selector; the backend assigns the customer role. Maps 1:1 to
 * RegisterRequest { firstName, lastName, email, password, phone }.
 *
 * On success it does NOT auto-login (AuthService.register returns no token) —
 * it toasts and redirects to /login.
 */
@Component({
  selector: 'app-register',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly hidePassword = signal(true);

  readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+\d][\d\s-]{6,19}$/)]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.auth.register(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.toast.success(
          `Account created for ${res.email}. Please sign in.`,
        );
        void this.router.navigate(['/login']);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(this.toMessage(err));
      },
    });
  }

  togglePassword(): void {
    this.hidePassword.update((v) => !v);
  }

  private toMessage(err: unknown): string {
    const status = (err as { status?: number })?.status;
    if (status === 409) {
      return 'An account with this email already exists.';
    }
    if (status === 400) {
      return 'Please check your details and try again.';
    }
    if (status === 0) {
      return 'Cannot reach the server. Check your connection and try again.';
    }
    return 'Something went wrong. Please try again.';
  }
}
