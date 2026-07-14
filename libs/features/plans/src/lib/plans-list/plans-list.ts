import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { SubscriptionPlan, SubscriptionPlanService } from '@subscript-frontend/core';
import { openConfirm, PlanCard, PlanFormDialog, ToastService } from '@subscript-frontend/shared';

/**
 * Plans catalog — lists every subscription plan across all services, with
 * create / edit / delete (Product Team management). Gated to product / it_admin.
 */
@Component({
  selector: 'app-plans-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule, PlanCard],
  templateUrl: './plans-list.html',
  styleUrl: './plans-list.scss',
})
export class PlansList {
  private readonly plansService = inject(SubscriptionPlanService);
  private readonly dialog = inject(MatDialog);
  private readonly toast = inject(ToastService);

  readonly plans = this.plansService.plans;
  readonly loading = this.plansService.loading;
  readonly error = this.plansService.error;
  readonly busyId = signal<number | null>(null);

  constructor() {
    this.plansService.loadPlans();
  }

  retry(): void {
    this.plansService.loadPlans();
  }

  add(): void {
    this.dialog.open(PlanFormDialog, {
      width: '620px',
      autoFocus: false,
      data: { plan: null, serviceId: null },
    });
  }

  edit(plan: SubscriptionPlan): void {
    this.dialog.open(PlanFormDialog, {
      width: '620px',
      autoFocus: false,
      data: { plan, serviceId: plan.service.serviceId },
    });
  }

  async remove(plan: SubscriptionPlan): Promise<void> {
    const confirmed = await openConfirm(this.dialog, {
      title: 'Delete plan?',
      message: `Delete "${plan.planName}"? This cannot be undone.`,
      confirmText: 'Delete',
      confirmColor: 'warn',
      icon: 'delete',
    });
    if (!confirmed) {
      return;
    }
    this.busyId.set(plan.planId);
    this.plansService.remove(plan.planId).subscribe({
      next: () => {
        this.busyId.set(null);
        this.toast.success('Plan deleted.');
      },
      error: () => {
        this.busyId.set(null);
        this.toast.error('Could not delete the plan. Please try again.');
      },
    });
  }
}
