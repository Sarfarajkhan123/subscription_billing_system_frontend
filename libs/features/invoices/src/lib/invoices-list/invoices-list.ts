import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import {
  AuthService,
  CustomerService,
  InvoiceResponse,
  InvoiceService,
} from '@subscript-frontend/core';
import { TableColumn, UiTable } from '@subscript-frontend/shared';

/**
 * Invoice history — a table of the customer's invoices. Row click opens the
 * invoice detail. Gated to customer / finance / support / it_admin.
 */
@Component({
  selector: 'app-invoices-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule, MatButtonModule, MatProgressSpinnerModule, UiTable],
  templateUrl: './invoices-list.html',
  styleUrl: './invoices-list.scss',
})
export class InvoicesList {
  private readonly customers = inject(CustomerService);
  private readonly invoices = inject(InvoiceService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  private readonly customerId = signal<number | null>(null);

  /** Finance / IT Admin see ALL invoices; customers see only their own. */
  private readonly isStaff = computed(() => {
    const role = this.auth.role();
    return role === 'finance' || role === 'it_admin';
  });

  readonly rows = this.invoices.invoices;
  readonly loading = this.invoices.loading;
  readonly error = this.invoices.error;

  readonly columns: TableColumn<InvoiceResponse>[] = [
    { key: 'invoiceNumber', header: 'Invoice #' },
    { key: 'issuedAt', header: 'Issued', type: 'date' },
    { key: 'dueDate', header: 'Due', type: 'date' },
    { key: 'totalAmount', header: 'Total', type: 'currency', align: 'right' },
    { key: 'status', header: 'Status', type: 'badge', align: 'center' },
  ];

  constructor() {
    if (this.isStaff()) {
      // Finance / IT Admin — all invoices.
      this.invoices.loadAll();
    } else {
      // Customer — only their own, resolved via GET /customers/me.
      this.customers.loadMe();
      effect(() => {
        const profile = this.customers.profile();
        if (profile && this.customerId() !== profile.customerId) {
          this.customerId.set(profile.customerId);
          this.invoices.loadByCustomer(profile.customerId);
        }
      });
    }
  }

  retry(): void {
    if (this.isStaff()) {
      this.invoices.loadAll();
      return;
    }
    const id = this.customerId();
    if (id) {
      this.invoices.loadByCustomer(id);
    } else {
      this.customers.loadMe();
    }
  }

  open(invoice: InvoiceResponse): void {
    void this.router.navigate(['/invoices', invoice.invoiceId]);
  }
}
