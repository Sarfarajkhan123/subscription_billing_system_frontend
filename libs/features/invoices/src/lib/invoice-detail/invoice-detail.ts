import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { InvoiceResponse, InvoiceService } from '@subscript-frontend/core';
import { StatusBadge, ToastService } from '@subscript-frontend/shared';
import { buildInvoicePrintHtml } from './invoice-print';

/**
 * Invoice detail — full breakdown of one invoice with a Download PDF action.
 *
 * PDF: there is no backend PDF endpoint in the API contract, so this generates
 * a print-to-PDF document client-side (opens a formatted invoice and triggers
 * the browser's print/Save-as-PDF). Swap `downloadPdf` for the API call if a
 * GET /api/invoices/{id}/pdf endpoint is added later.
 */
@Component({
  selector: 'app-invoice-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    DatePipe,
    RouterLink,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    StatusBadge,
  ],
  templateUrl: './invoice-detail.html',
  styleUrl: './invoice-detail.scss',
})
export class InvoiceDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly invoices = inject(InvoiceService);
  private readonly toast = inject(ToastService);

  readonly invoice = signal<InvoiceResponse | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  constructor() {
    this.load();
  }

  load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.error.set('Invalid invoice.');
      this.loading.set(false);
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.invoices.getById(id).subscribe({
      next: (inv) => {
        this.invoice.set(inv);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Could not load this invoice.');
      },
    });
  }

  downloadPdf(): void {
    const inv = this.invoice();
    if (!inv) {
      return;
    }
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win) {
      this.toast.error('Please allow pop-ups to download the invoice.');
      return;
    }
    win.document.write(buildInvoicePrintHtml(inv));
    win.document.close();
    win.focus();
    win.print();
  }
}
