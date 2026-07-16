import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { ReportsService } from '@subscript-frontend/core';

/** A single stat card shown on the page. */
interface ReportCard {
  label: string;
  value: number;
  kind: 'currency' | 'number';
}

/**
 * Reports — real data from GET /api/reports/summary (Finance / IT Admin).
 * The JWT is attached by the app-wide auth interceptor; RBAC is enforced by
 * the backend (403 for other roles) and the route guard.
 */
@Component({
  selector: 'app-reports-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    DecimalPipe,
    MatIconModule,
    MatProgressSpinnerModule,
    MatButtonModule,
  ],
  templateUrl: './reports-page.html',
  styleUrl: './reports-page.scss',
})
export class ReportsPage {
  private readonly reports = inject(ReportsService);

  readonly loading = this.reports.loading;
  readonly error = this.reports.error;
  readonly summary = this.reports.summary;

  readonly cards = computed<ReportCard[]>(() => {
    const s = this.summary();
    if (!s) {
      return [];
    }
    return [
      { label: 'MRR', value: s.mrr, kind: 'currency' },
      { label: 'ARR', value: s.arr, kind: 'currency' },
      { label: 'Revenue (paid)', value: s.revenue, kind: 'currency' },
      { label: 'Payments received', value: s.payments, kind: 'currency' },
      { label: 'Active subscriptions', value: s.activeSubscriptions, kind: 'number' },
      { label: 'Total customers', value: s.totalCustomers, kind: 'number' },
      { label: 'Paid invoices', value: s.paidInvoices, kind: 'number' },
      { label: 'Pending invoices', value: s.pendingInvoices, kind: 'number' },
    ];
  });

  constructor() {
    this.reports.loadSummary();
  }

  retry(): void {
    this.reports.loadSummary();
  }
}
