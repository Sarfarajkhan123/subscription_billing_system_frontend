import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { Color, LineChartModule, ScaleType } from '@swimlane/ngx-charts';
import {
  CustomerService,
  SubscriptionService,
  UsageDataResponse,
  UsageService,
} from '@subscript-frontend/core';
import { TableColumn, UiTable } from '@subscript-frontend/shared';

/**
 * Usage page — pick one of the customer's subscriptions and view its usage:
 * current totals, an API-calls-over-time chart (ngx-charts), and a history
 * table. Gated to customer / product / it_admin.
 */
@Component({
  selector: 'app-usage-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatSelectModule,
    MatIconModule,
    MatProgressSpinnerModule,
    LineChartModule,
    UiTable,
  ],
  templateUrl: './usage-page.html',
  styleUrl: './usage-page.scss',
})
export class UsagePage {
  private readonly customers = inject(CustomerService);
  private readonly subsService = inject(SubscriptionService);
  private readonly usageService = inject(UsageService);

  private readonly customerId = signal<number | null>(null);

  readonly subscriptions = this.subsService.subscriptions;
  readonly usage = this.usageService.usage;
  readonly loading = this.usageService.loading;
  readonly error = this.usageService.error;

  readonly selected = new FormControl<number | null>(null);
  private readonly selectedId = signal<number | null>(null);

  readonly colorScheme: Color = {
    name: 'usage',
    selectable: true,
    group: ScaleType.Ordinal,
    domain: ['#1976d2'],
  };

  readonly columns: TableColumn<UsageDataResponse>[] = [
    { key: 'recordedAt', header: 'Recorded', type: 'date', dateFormat: 'short' },
    { key: 'apiCalls', header: 'API calls', type: 'number', align: 'right' },
    { key: 'activeUsers', header: 'Active users', type: 'number', align: 'right' },
    { key: 'storageGb', header: 'Storage (GB)', type: 'number', align: 'right' },
    { key: 'overageCharge', header: 'Overage', type: 'currency', align: 'right' },
  ];

  /** Records sorted oldest → newest for the chart line. */
  private readonly sorted = computed(() =>
    [...this.usage()].sort((a, b) => a.recordedAt.localeCompare(b.recordedAt)),
  );

  readonly chartData = computed(() => [
    {
      name: 'API Calls',
      series: this.sorted().map((u) => ({
        name: u.recordedAt.slice(0, 10),
        value: u.apiCalls ?? 0,
      })),
    },
  ]);

  readonly totalApiCalls = computed(() =>
    this.usage().reduce((s, u) => s + (u.apiCalls ?? 0), 0),
  );
  private readonly latest = computed(() => {
    const s = this.sorted();
    return s.length ? s[s.length - 1] : null;
  });
  readonly latestActiveUsers = computed(() => this.latest()?.activeUsers ?? 0);
  readonly latestStorage = computed(() => this.latest()?.storageGb ?? 0);
  readonly totalOverage = computed(() =>
    this.usage().reduce((s, u) => s + (u.overageCharge ?? 0), 0),
  );

  constructor() {
    this.customers.loadMe();
    // Load the customer's subscriptions to populate the picker.
    effect(() => {
      const profile = this.customers.profile();
      if (profile && this.customerId() !== profile.customerId) {
        this.customerId.set(profile.customerId);
        this.subsService.loadByCustomer(profile.customerId);
      }
    });

    // Auto-select the first subscription once they load.
    effect(() => {
      const subs = this.subscriptions();
      if (subs.length > 0 && this.selectedId() === null) {
        this.selected.setValue(subs[0].subscriptionId);
        this.selectedId.set(subs[0].subscriptionId);
        this.usageService.loadBySubscription(subs[0].subscriptionId);
      }
    });

    this.selected.valueChanges.subscribe((id) => {
      this.selectedId.set(id);
      if (id != null) {
        this.usageService.loadBySubscription(id);
      } else {
        this.usageService.clear();
      }
    });
  }

  retry(): void {
    const id = this.selectedId();
    if (id != null) {
      this.usageService.loadBySubscription(id);
    }
  }
}
