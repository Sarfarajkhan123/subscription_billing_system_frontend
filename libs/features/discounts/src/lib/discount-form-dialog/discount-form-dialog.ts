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
  Discount,
  DiscountService,
  DiscountType,
  DiscountWriteRequest,
} from '@subscript-frontend/core';
import { ToastService } from '@subscript-frontend/shared';

export interface DiscountFormDialogData {
  discount: Discount | null;
}

const TYPES: DiscountType[] = ['percentage', 'fixed_amount'];

/** Create or edit a discount/coupon (POST/PUT /api/discounts). */
@Component({
  selector: 'app-discount-form-dialog',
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
  templateUrl: './discount-form-dialog.html',
  styleUrl: './discount-form-dialog.scss',
})
export class DiscountFormDialog {
  private readonly data = inject<DiscountFormDialogData>(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(DiscountService);
  private readonly ref = inject(MatDialogRef<DiscountFormDialog>);
  private readonly toast = inject(ToastService);

  readonly types = TYPES;
  readonly isEdit = this.data.discount !== null;
  readonly saving = signal(false);

  private readonly d = this.data.discount;

  readonly form = this.fb.nonNullable.group({
    couponCode: [this.d?.couponCode ?? '', [Validators.required, Validators.maxLength(50)]],
    discountType: [this.d?.discountType ?? ('percentage' as DiscountType), [Validators.required]],
    discountValue: [this.d?.discountValue ?? 0, [Validators.required, Validators.min(0)]],
    maxUses: [this.d?.maxUses ?? (null as number | null)],
    startDate: [this.d?.startDate ?? '', [Validators.required]],
    endDate: [this.d?.endDate ?? '', [Validators.required]],
    isActive: [this.d?.isActive ?? true],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const payload: DiscountWriteRequest = {
      couponCode: v.couponCode.trim(),
      discountType: v.discountType,
      discountValue: Number(v.discountValue),
      maxUses: v.maxUses === null || (v.maxUses as unknown) === '' ? null : Number(v.maxUses),
      startDate: v.startDate,
      endDate: v.endDate,
      isActive: v.isActive,
    };

    this.saving.set(true);
    const req$ = this.d
      ? this.service.update(this.d.discountId, payload)
      : this.service.create(payload);

    req$.subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(this.isEdit ? 'Discount updated.' : 'Discount created.');
        this.ref.close(true);
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Could not save the discount. Please try again.');
      },
    });
  }
}
