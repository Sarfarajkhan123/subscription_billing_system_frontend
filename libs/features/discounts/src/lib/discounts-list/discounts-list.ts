import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Discount, DiscountService } from '@subscript-frontend/core';
import {
  openConfirm,
  TableAction,
  TableColumn,
  ToastService,
  UiTable,
} from '@subscript-frontend/shared';
import { DiscountFormDialog } from '../discount-form-dialog/discount-form-dialog';

/** Flattened row for the table. */
interface DiscountRow {
  discountId: number;
  couponCode: string;
  type: string;
  value: string;
  uses: string;
  startDate: string;
  endDate: string;
  status: string;
}

/**
 * Discounts — promotional coupon management for the Product Team.
 * Gated to product / it_admin. Uses /api/discounts.
 */
@Component({
  selector: 'app-discounts-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule, UiTable],
  templateUrl: './discounts-list.html',
  styleUrl: './discounts-list.scss',
})
export class DiscountsList {
  private readonly service = inject(DiscountService);
  private readonly dialog = inject(MatDialog);
  private readonly toast = inject(ToastService);

  readonly loading = this.service.loading;
  readonly error = this.service.error;

  readonly columns: TableColumn<DiscountRow>[] = [
    { key: 'couponCode', header: 'Code' },
    { key: 'type', header: 'Type', type: 'badge' },
    { key: 'value', header: 'Value', align: 'right' },
    { key: 'uses', header: 'Uses', align: 'right' },
    { key: 'startDate', header: 'Starts', type: 'date' },
    { key: 'endDate', header: 'Ends', type: 'date' },
    { key: 'status', header: 'Status', type: 'badge', align: 'center' },
  ];

  readonly actions: TableAction[] = [
    { id: 'edit', icon: 'edit', label: 'Edit' },
    { id: 'deactivate', icon: 'block', label: 'Deactivate' },
    { id: 'delete', icon: 'delete', label: 'Delete', color: 'warn' },
  ];

  readonly rows = computed<DiscountRow[]>(() =>
    this.service.discounts().map((d) => ({
      discountId: d.discountId,
      couponCode: d.couponCode,
      type: d.discountType,
      value:
        d.discountType === 'percentage'
          ? `${d.discountValue}%`
          : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(d.discountValue),
      uses: `${d.currentUses} / ${d.maxUses ?? '∞'}`,
      startDate: d.startDate,
      endDate: d.endDate,
      status: d.isActive ? 'active' : 'inactive',
    })),
  );

  readonly busy = signal(false);

  constructor() {
    this.service.loadAll();
  }

  retry(): void {
    this.service.loadAll();
  }

  private find(id: number): Discount | undefined {
    return this.service.discounts().find((d) => d.discountId === id);
  }

  add(): void {
    this.dialog.open(DiscountFormDialog, {
      width: '520px',
      autoFocus: false,
      data: { discount: null },
    });
  }

  onAction(event: { action: string; row: DiscountRow }): void {
    const discount = this.find(event.row.discountId);
    if (!discount) {
      return;
    }
    if (event.action === 'edit') {
      this.dialog.open(DiscountFormDialog, {
        width: '520px',
        autoFocus: false,
        data: { discount },
      });
    } else if (event.action === 'deactivate') {
      this.deactivate(discount);
    } else if (event.action === 'delete') {
      void this.remove(discount);
    }
  }

  private deactivate(discount: Discount): void {
    if (!discount.isActive) {
      this.toast.info('This discount is already inactive.');
      return;
    }
    this.busy.set(true);
    this.service.deactivate(discount.discountId).subscribe({
      next: () => {
        this.busy.set(false);
        this.toast.success('Discount deactivated.');
      },
      error: () => {
        this.busy.set(false);
        this.toast.error('Could not deactivate the discount.');
      },
    });
  }

  private async remove(discount: Discount): Promise<void> {
    const confirmed = await openConfirm(this.dialog, {
      title: 'Delete discount?',
      message: `Delete coupon "${discount.couponCode}"? This cannot be undone.`,
      confirmText: 'Delete',
      confirmColor: 'warn',
      icon: 'delete',
    });
    if (!confirmed) {
      return;
    }
    this.service.remove(discount.discountId).subscribe({
      next: () => this.toast.success('Discount deleted.'),
      error: () => this.toast.error('Could not delete the discount.'),
    });
  }
}
