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
import {
  InvoiceService,
  PaymentOrderResponse,
  PaymentService,
} from '@subscript-frontend/core';
import { ToastService } from '@subscript-frontend/shared';

export interface PayInvoiceDialogData {
  customerId: number;
}

/** Razorpay Checkout is loaded globally via index.html. */
declare const Razorpay: new (options: Record<string, unknown>) => {
  open: () => void;
};

/** Razorpay's success-handler payload. */
interface RazorpayResult {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

/**
 * Pay Invoice dialog — pick one of the customer's unpaid invoices, then pay it
 * through Razorpay Test Checkout. The backend creates the order
 * (POST /payments/order), Checkout collects the payment, and the backend
 * verifies the signature (POST /payments/verify) before marking the invoice
 * paid. No amount/method is entered here — Razorpay handles the method and the
 * amount comes from the backend order (the invoice total).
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

  readonly loading = this.invoices.loading;
  readonly paying = signal(false);

  /** Only invoices that still need paying. */
  readonly unpaid = computed(() =>
    this.invoices.invoices().filter((i) => i.status !== 'paid'),
  );

  readonly form = this.fb.nonNullable.group({
    invoiceId: [null as number | null, Validators.required],
  });

  constructor() {
    this.invoices.loadByCustomer(this.data.customerId);
  }

  submit(): void {
    if (this.form.invalid || typeof Razorpay === 'undefined') {
      this.form.markAllAsTouched();
      if (typeof Razorpay === 'undefined') {
        this.toast.error('Payment library failed to load. Please retry.');
      }
      return;
    }
    const invoiceId = this.form.controls.invoiceId.value as number;

    this.paying.set(true);
    this.payments.createOrder({ invoiceId }).subscribe({
      next: (order) => this.openCheckout(order),
      error: (err) => {
        this.paying.set(false);
        this.toast.error(this.backendMessage(err, 'Could not start payment.'));
      },
    });
  }

  /** Open Razorpay Checkout for the backend-created order. */
  private openCheckout(order: PaymentOrderResponse): void {
    const rzp = new Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      order_id: order.orderId,
      name: 'Subscript Billing',
      description: `Invoice ${order.invoiceNumber}`,
      handler: (result: RazorpayResult) => this.finalize(result),
      modal: {
        ondismiss: () => this.paying.set(false),
      },
    });
    rzp.open();
  }

  /** Verify the Razorpay signature server-side; the backend marks the invoice paid. */
  private finalize(result: RazorpayResult): void {
    this.payments
      .verify({
        razorpayOrderId: result.razorpay_order_id,
        razorpayPaymentId: result.razorpay_payment_id,
        razorpaySignature: result.razorpay_signature,
      })
      .subscribe({
        next: () => {
          this.paying.set(false);
          this.toast.success('Payment successful.');
          this.ref.close(true);
        },
        error: (err) => {
          this.paying.set(false);
          this.toast.error(
            this.backendMessage(err, 'Payment verification failed.'),
          );
        },
      });
  }

  private backendMessage(err: unknown, fallback: string): string {
    const msg = (err as { error?: { message?: string } })?.error?.message;
    return msg && msg.trim() ? msg : fallback;
  }
}
