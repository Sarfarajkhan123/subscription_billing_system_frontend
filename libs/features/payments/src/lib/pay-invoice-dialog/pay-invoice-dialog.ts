import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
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
import { MatSelectModule } from '@angular/material/select';
import { InvoiceService, PaymentService } from '@subscript-frontend/core';
import { ToastService } from '@subscript-frontend/shared';

export interface PayInvoiceDialogData {
  customerId: number;
}

/** Preset payment-method labels (backend field is a free-form String). */
const METHODS = ['Credit Card', 'Debit Card', 'PayPal', 'Bank Transfer'];

/**
 * Pay Invoice dialog — pick one of the customer's unpaid invoices and pay it
 * (POST /api/payments). Amount defaults to the invoice total.
 */
@Component({
  selector: 'app-pay-invoice-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './pay-invoice-dialog.html',
  styleUrl: './pay-invoice-dialog.scss',
})
export class PayInvoiceDialog {
  private readonly data = inject<PayInvoiceDialogData>(MAT_DIALOG_DATA);
  private readonly invoices = inject(InvoiceService);
  private readonly payments = inject(PaymentService);
  private readonly ref = inject(MatDialogRef<PayInvoiceDialog>);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly methods = METHODS;
  readonly loading = this.invoices.loading;
  readonly paying = signal(false);

  /** Only invoices that still need paying. */
  readonly unpaid = computed(() =>
    this.invoices.invoices().filter((i) => i.status !== 'paid'),
  );

  readonly form = this.fb.nonNullable.group({
    invoiceId: [null as number | null, Validators.required],
    paymentMethod: ['Credit Card', Validators.required],
    amount: [0, [Validators.required, Validators.min(0.01)]],
  });

  constructor() {
    this.invoices.loadByCustomer(this.data.customerId);
    // When an invoice is chosen, default the amount to its total.
    this.form.controls.invoiceId.valueChanges.subscribe((id) => {
      const inv = this.invoices.invoices().find((i) => i.invoiceId === id);
      if (inv) {
        this.form.controls.amount.setValue(inv.totalAmount);
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { invoiceId, paymentMethod, amount } = this.form.getRawValue();

    this.paying.set(true);
    this.payments
      .pay({
        invoiceId: invoiceId as number,
        paymentMethod,
        amount,
        customerId: this.data.customerId,
      })
      .subscribe({
        next: () => {
          this.paying.set(false);
          this.toast.success('Payment successful.');
          this.ref.close(true);
        },
        error: () => {
          this.paying.set(false);
          this.toast.error('Payment failed. Please try again.');
        },
      });
  }
}
