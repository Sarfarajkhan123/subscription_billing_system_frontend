import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  CustomerService,
  PaymentMethod,
  PaymentMethodService,
} from '@subscript-frontend/core';
import { openConfirm, StatusBadge, ToastService } from '@subscript-frontend/shared';

/**
 * Payment Methods — lists the customer's saved payment methods and allows
 * removing them. Reached from the Payments page; gated by the parent /payments
 * roleGuard.
 *
 * TODO(dto): Add / edit / set-default are NOT wired yet — the backend request
 * DTO for POST/PUT /api/payment-methods has not been provided. Re-enable once
 * PaymentMethodRequest exists (see payment-method.model.ts + the service).
 */
@Component({
  selector: 'app-payment-methods',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    StatusBadge,
  ],
  templateUrl: './payment-methods.html',
  styleUrl: './payment-methods.scss',
})
export class PaymentMethods {
  private readonly customers = inject(CustomerService);
  private readonly methodsService = inject(PaymentMethodService);
  private readonly dialog = inject(MatDialog);
  private readonly toast = inject(ToastService);

  private readonly customerId = signal<number | null>(null);

  readonly methods = this.methodsService.methods;
  readonly loading = this.methodsService.loading;
  readonly error = this.methodsService.error;
  readonly busyId = signal<number | null>(null);

  constructor() {
    this.customers.loadMe();
    effect(() => {
      const profile = this.customers.profile();
      if (profile && this.customerId() !== profile.customerId) {
        this.customerId.set(profile.customerId);
        this.methodsService.loadByCustomer(profile.customerId);
      }
    });
  }

  retry(): void {
    const id = this.customerId();
    if (id) {
      this.methodsService.loadByCustomer(id);
    } else {
      this.customers.loadMe();
    }
  }

  /** Display label for a method. */
  label(m: PaymentMethod): string {
    if (m.paymentType === 'upi') {
      return m.upiId ?? 'UPI';
    }
    const brand = m.cardBrand ?? 'Card';
    return `${brand} •••• ${m.cardLastFour ?? '----'}`;
  }

  async remove(method: PaymentMethod): Promise<void> {
    const confirmed = await openConfirm(this.dialog, {
      title: 'Remove payment method?',
      message: `Remove ${this.label(method)}? This cannot be undone.`,
      confirmText: 'Remove',
      confirmColor: 'warn',
      icon: 'delete',
    });
    if (!confirmed) {
      return;
    }
    this.busyId.set(method.methodId);
    this.methodsService.remove(method.methodId).subscribe({
      next: () => {
        this.busyId.set(null);
        this.toast.success('Payment method removed.');
      },
      error: () => {
        this.busyId.set(null);
        this.toast.error('Could not remove the payment method.');
      },
    });
  }
}
