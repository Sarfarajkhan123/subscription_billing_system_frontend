import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  SubscriptionPlan,
  SubscriptionPlanService,
  SubscriptionResponse,
  SubscriptionService,
} from '@subscript-frontend/core';
import { PlanCard, ToastService } from '@subscript-frontend/shared';

export interface UpgradeDialogData {
  subscription: SubscriptionResponse;
}

/**
 * Upgrade dialog — shows the other plans available for the subscription's
 * service and switches to the chosen one (PUT /api/subscriptions/{id}/upgrade).
 */
@Component({
  selector: 'app-upgrade-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    PlanCard,
  ],
  templateUrl: './upgrade-dialog.html',
  styleUrl: './upgrade-dialog.scss',
})
export class UpgradeDialog {
  readonly data = inject<UpgradeDialogData>(MAT_DIALOG_DATA);
  private readonly plansService = inject(SubscriptionPlanService);
  private readonly subs = inject(SubscriptionService);
  private readonly ref = inject(MatDialogRef<UpgradeDialog>);
  private readonly toast = inject(ToastService);

  readonly plans = signal<SubscriptionPlan[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly upgradingPlanId = signal<number | null>(null);

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.plansService.getPlansByService(this.data.subscription.serviceId).subscribe({
      next: (list) => {
        // Exclude the plan the subscription is already on.
        this.plans.set(list.filter((p) => p.planId !== this.data.subscription.planId));
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Could not load plans. Please try again.');
      },
    });
  }

  upgrade(planId: number): void {
    this.upgradingPlanId.set(planId);
    this.subs.upgrade(this.data.subscription.subscriptionId, planId).subscribe({
      next: () => {
        this.upgradingPlanId.set(null);
        this.toast.success('Plan upgraded.');
        this.ref.close(true);
      },
      error: () => {
        this.upgradingPlanId.set(null);
        this.toast.error('Could not upgrade the plan. Please try again.');
      },
    });
  }
}
