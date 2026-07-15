import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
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
import {
  Discount,
  DiscountService,
  SubscriptionPlanService,
  SubscriptionService,
} from '@subscript-frontend/core';
import { PlanCard, ToastService } from '@subscript-frontend/shared';

type CouponState = 'idle' | 'validating' | 'valid' | 'invalid';

/**
 * Subscribe dialog — the customer browses all plans and subscribes to one
 * (POST /api/subscriptions). An optional coupon can be validated against the
 * existing GET /api/discounts/validate/{code} endpoint before subscribing.
 */
@Component({
  selector: 'app-subscribe-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
    PlanCard,
  ],
  templateUrl: './subscribe-dialog.html',
  styleUrl: './subscribe-dialog.scss',
})
export class SubscribeDialog {
  private readonly plansService = inject(SubscriptionPlanService);
  private readonly subs = inject(SubscriptionService);
  private readonly discounts = inject(DiscountService);
  private readonly ref = inject(MatDialogRef<SubscribeDialog>);
  private readonly toast = inject(ToastService);
  /** customerId resolved by the parent list (from GET /customers/me). */
  private readonly data = inject<{ customerId: number }>(MAT_DIALOG_DATA);

  readonly plans = this.plansService.plans;
  readonly loading = this.plansService.loading;
  readonly error = this.plansService.error;

  readonly coupon = new FormControl('', { nonNullable: true });
  readonly subscribingPlanId = signal<number | null>(null);

  /** Coupon validation state + the validated discount (if any). */
  readonly couponState = signal<CouponState>('idle');
  readonly appliedDiscount = signal<Discount | null>(null);

  /** Human-readable description of the applied discount, e.g. "20% off". */
  readonly discountLabel = computed(() => {
    const d = this.appliedDiscount();
    if (!d) {
      return '';
    }
    return d.discountType === 'percentage'
      ? `${d.discountValue}% off`
      : `$${d.discountValue} off`;
  });

  constructor() {
    this.plansService.loadPlans();
    // Any edit to the code resets the validation state.
    this.coupon.valueChanges.subscribe(() => {
      if (this.couponState() !== 'idle') {
        this.couponState.set('idle');
        this.appliedDiscount.set(null);
      }
    });
  }

  retry(): void {
    this.plansService.loadPlans();
  }

  /** Validate the entered coupon via GET /api/discounts/validate/{code}. */
  applyCoupon(): void {
    const code = this.coupon.value.trim();
    if (!code) {
      this.couponState.set('idle');
      this.appliedDiscount.set(null);
      return;
    }
    this.couponState.set('validating');
    this.discounts.validate(code).subscribe({
      next: (discount) => {
        this.appliedDiscount.set(discount);
        this.couponState.set('valid');
      },
      error: () => {
        this.appliedDiscount.set(null);
        this.couponState.set('invalid');
      },
    });
  }

  subscribe(planId: number): void {
    this.subscribingPlanId.set(planId);
    this.subs
      .subscribe(this.data.customerId, planId, this.coupon.value)
      .subscribe({
        next: () => {
          this.subscribingPlanId.set(null);
          this.toast.success('Subscription created.');
          this.ref.close(true);
        },
        error: () => {
          this.subscribingPlanId.set(null);
          this.toast.error('Could not subscribe. Please try again.');
        },
      });
  }
}
