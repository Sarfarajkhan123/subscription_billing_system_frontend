import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import {
  BillingCycle,
  PlanTier,
  PlanWriteRequest,
  PricingType,
  ServiceCatalogService,
  SubscriptionPlan,
  SubscriptionPlanService,
} from '@subscript-frontend/core';
import { ToastService } from '../toast/toast.service';

export interface PlanFormDialogData {
  /** Existing plan to edit, or null to create. */
  plan: SubscriptionPlan | null;
  /** Target service id when creating under a specific service (else picker shown). */
  serviceId: number | null;
}

const TIERS: PlanTier[] = ['basic', 'pro', 'enterprise'];
const PRICING: PricingType[] = ['fixed', 'usage_based'];
const CYCLES: BillingCycle[] = ['monthly', 'annual'];

/**
 * Create or edit a subscription plan (POST /api/plans/service/{serviceId},
 * PUT /api/plans/{id}). Shared so both the Plans page and Service-detail can
 * open it.
 *
 * On edit, planTier / pricingType / trialDays are disabled because the backend
 * updatePlan ignores them (create-only fields).
 */
@Component({
  selector: 'app-plan-form-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './plan-form-dialog.html',
  styleUrl: './plan-form-dialog.scss',
})
export class PlanFormDialog {
  private readonly data = inject<PlanFormDialogData>(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly plans = inject(SubscriptionPlanService);
  private readonly catalog = inject(ServiceCatalogService);
  private readonly ref = inject(MatDialogRef<PlanFormDialog>);
  private readonly toast = inject(ToastService);

  readonly tiers = TIERS;
  readonly pricingTypes = PRICING;
  readonly cycles = CYCLES;

  readonly isEdit = this.data.plan !== null;
  /** Show a service picker only when creating without a fixed service. */
  readonly showServicePicker = !this.isEdit && this.data.serviceId == null;
  readonly services = this.catalog.services;
  readonly saving = signal(false);

  private readonly p = this.data.plan;

  readonly form = this.fb.nonNullable.group({
    serviceId: [
      this.data.serviceId ?? this.p?.service.serviceId ?? (null as number | null),
      this.showServicePicker ? [Validators.required] : [],
    ],
    planName: [this.p?.planName ?? '', [Validators.required, Validators.maxLength(100)]],
    planTier: [{ value: this.p?.planTier ?? ('basic' as PlanTier), disabled: this.isEdit }, [Validators.required]],
    pricingType: [{ value: this.p?.pricingType ?? ('fixed' as PricingType), disabled: this.isEdit }, [Validators.required]],
    basePrice: [this.p?.basePrice ?? (null as number | null)],
    billingCycle: [this.p?.billingCycle ?? ('monthly' as BillingCycle), [Validators.required]],
    trialDays: [{ value: this.p?.trialDays ?? 0, disabled: this.isEdit }, [Validators.min(0)]],
    usageLimit: [this.p?.usageLimit ?? (null as number | null)],
    features: [this.p?.features ?? ''],
    isActive: [this.p?.isActive ?? true],
  });

  constructor() {
    if (this.showServicePicker) {
      this.catalog.loadServices();
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const payload: PlanWriteRequest = {
      planName: v.planName,
      planTier: v.planTier,
      pricingType: v.pricingType,
      basePrice: v.basePrice === null || (v.basePrice as unknown) === '' ? null : Number(v.basePrice),
      billingCycle: v.billingCycle,
      usageLimit: v.usageLimit === null || (v.usageLimit as unknown) === '' ? null : Number(v.usageLimit),
      trialDays: Number(v.trialDays) || 0,
      features: v.features?.trim() ? v.features : null,
      isActive: v.isActive,
    };

    this.saving.set(true);
    const req$ = this.p
      ? this.plans.update(this.p.planId, payload)
      : this.plans.create((this.data.serviceId ?? v.serviceId) as number, payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(this.isEdit ? 'Plan updated.' : 'Plan created.');
        this.ref.close(true);
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Could not save the plan. Please try again.');
      },
    });
  }
}
