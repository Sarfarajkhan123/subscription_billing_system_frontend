import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  AuthService,
  CustomerService,
  PaymentResponse,
  PaymentService,
} from '@subscript-frontend/core';
import { TableColumn, UiTable } from '@subscript-frontend/shared';
import { PayInvoiceDialog } from '../pay-invoice-dialog/pay-invoice-dialog';

/**
 * Payment history — a table of the customer's payments, plus a "Pay an
 * invoice" action. Gated to customer / finance / it_admin.
 */
@Component({
  selector: 'app-payments-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatButtonModule, MatIconModule, MatProgressSpinnerModule, UiTable],
  templateUrl: './payments-list.html',
  styleUrl: './payments-list.scss',
})
export class PaymentsList {
  private readonly customers = inject(CustomerService);
  private readonly payments = inject(PaymentService);
  private readonly auth = inject(AuthService);
  private readonly dialog = inject(MatDialog);

  private readonly customerId = signal<number | null>(null);
  /** Finance / IT Admin see ALL payments; customers see only their own. */
  private readonly isStaff = computed(
    () => this.auth.role() === 'finance' || this.auth.role() === 'it_admin',
  );

  readonly rows = this.payments.payments;
  readonly loading = this.payments.loading;
  readonly error = this.payments.error;

  readonly columns: TableColumn<PaymentResponse>[] = [
    { key: 'invoiceNumber', header: 'Invoice' },
    { key: 'transactionId', header: 'Transaction' },
    { key: 'amount', header: 'Amount', type: 'currency', align: 'right' },
    { key: 'paymentMethod', header: 'Method' },
    { key: 'status', header: 'Status', type: 'badge', align: 'center' },
    { key: 'paidAt', header: 'Paid', type: 'date' },
  ];

  constructor() {
    if (this.isStaff()) {
      // Finance / IT Admin: all payments, no customer profile needed.
      this.payments.loadAll();
    } else {
      this.customers.loadMe();
      effect(() => {
        const profile = this.customers.profile();
        if (profile && this.customerId() !== profile.customerId) {
          this.customerId.set(profile.customerId);
          this.payments.loadByCustomer(profile.customerId);
        }
      });
    }
  }

  /** Only customers pay invoices; staff manage/view. */
  readonly canPay = computed(() => !this.isStaff());

  retry(): void {
    if (this.isStaff()) {
      this.payments.loadAll();
      return;
    }
    const id = this.customerId();
    if (id) {
      this.payments.loadByCustomer(id);
    } else {
      this.customers.loadMe();
    }
  }

  payInvoice(): void {
    const id = this.customerId();
    if (id == null) {
      return;
    }
    this.dialog.open(PayInvoiceDialog, {
      width: '520px',
      autoFocus: false,
      data: { customerId: id },
    });
  }
}
