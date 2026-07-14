import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin } from 'rxjs';
import {
  SaasService,
  ServiceCatalogService,
  SubscriptionPlan,
  SubscriptionPlanService,
} from '@subscript-frontend/core';
import { openConfirm, PlanCard, PlanFormDialog, ToastService } from '@subscript-frontend/shared';

/**
 * Service detail — shows one SaaS service and the plans offered under it, with
 * plan create / edit / delete for the Product Team.
 * Loads GET /api/services/{id} and GET /api/plans/service/{id} together.
 */
@Component({
  selector: 'app-service-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    PlanCard,
  ],
  templateUrl: './service-detail.html',
  styleUrl: './service-detail.scss',
})
export class ServiceDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly catalog = inject(ServiceCatalogService);
  private readonly plansService = inject(SubscriptionPlanService);
  private readonly dialog = inject(MatDialog);
  private readonly toast = inject(ToastService);

  readonly service = signal<SaasService | null>(null);
  readonly plans = signal<SubscriptionPlan[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly busyId = signal<number | null>(null);

  constructor() {
    this.load();
  }

  load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error.set('Invalid service.');
      this.loading.set(false);
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    forkJoin({
      service: this.catalog.getService(id),
      plans: this.plansService.getPlansByService(id),
    }).subscribe({
      next: ({ service, plans }) => {
        this.service.set(service);
        this.plans.set(plans);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Could not load this service.');
      },
    });
  }

  private reloadPlans(): void {
    const id = this.service()?.serviceId;
    if (id == null) {
      return;
    }
    this.plansService.getPlansByService(id).subscribe((list) => this.plans.set(list));
  }

  addPlan(): void {
    const svc = this.service();
    if (!svc) {
      return;
    }
    this.dialog
      .open(PlanFormDialog, {
        width: '620px',
        autoFocus: false,
        data: { plan: null, serviceId: svc.serviceId },
      })
      .afterClosed()
      .subscribe((ok) => ok && this.reloadPlans());
  }

  editPlan(plan: SubscriptionPlan): void {
    this.dialog
      .open(PlanFormDialog, {
        width: '620px',
        autoFocus: false,
        data: { plan, serviceId: this.service()?.serviceId ?? plan.service.serviceId },
      })
      .afterClosed()
      .subscribe((ok) => ok && this.reloadPlans());
  }

  async removePlan(plan: SubscriptionPlan): Promise<void> {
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
        this.plans.update((l) => l.filter((p) => p.planId !== plan.planId));
        this.toast.success('Plan deleted.');
      },
      error: () => {
        this.busyId.set(null);
        this.toast.error('Could not delete the plan. Please try again.');
      },
    });
  }
}
