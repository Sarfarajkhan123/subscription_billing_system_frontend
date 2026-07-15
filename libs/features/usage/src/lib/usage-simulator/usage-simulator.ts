import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import {
  CustomerService,
  SubscriptionResponse,
  SubscriptionService,
  UsageService,
} from '@subscript-frontend/core';
import { ToastService } from '@subscript-frontend/shared';

/**
 * Usage Simulator — generates real usage traffic against the backend so every
 * downstream view (usage page, dashboard, invoices) reflects it. It ONLY calls
 * the existing usage recording endpoint (POST /api/usage/record); no billing or
 * overage maths happens here — the backend stays the single source of truth.
 *
 * RBAC (enforced server-side too): a customer generates only for their own
 * subscriptions; IT Admin for any. The route is gated to customer / it_admin.
 */
@Component({
  selector: 'app-usage-simulator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    DecimalPipe,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './usage-simulator.html',
  styleUrl: './usage-simulator.scss',
})
export class UsageSimulator {
  private readonly customers = inject(CustomerService);
  private readonly subsService = inject(SubscriptionService);
  private readonly usageService = inject(UsageService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly usage = this.usageService.usage;

  /**
   * Only subscriptions that can accept usage are selectable — dead ones
   * (cancelled / expired) are excluded so the customer can't trigger the
   * backend's 409 status guard.
   */
  readonly subscriptions = computed(() =>
    this.subsService
      .subscriptions()
      .filter((s) => s.status !== 'cancelled' && s.status !== 'expired'),
  );

  readonly selected = new FormControl<number | null>(null);
  private readonly selectedId = signal<number | null>(null);

  /** In-flight guard so buttons don't stack requests. */
  readonly busy = signal(false);
  /** True while continuous traffic is running. */
  readonly running = signal(false);
  private intervalId: ReturnType<typeof setInterval> | null = null;

  /**
   * Meter-based usage metrics (limit / remaining / % / overage) — computed
   * entirely on the backend from the plan's meter configuration. The UI only
   * displays them; nothing is calculated in Angular.
   */
  readonly summary = this.usageService.summary;

  constructor() {
    // The simulator acts as the customer's own application, so it only ever
    // targets the signed-in customer's subscriptions.
    this.customers.loadMe();
    effect(() => {
      const profile = this.customers.profile();
      if (profile) {
        this.subsService.loadByCustomer(profile.customerId);
      }
    });

    // Stop any running simulation and free the timer on teardown.
    this.destroyRef.onDestroy(() => this.stop());

    this.selected.valueChanges.subscribe((id) => {
      this.stop();
      this.selectedId.set(id);
      if (id != null) {
        this.refresh(id);
      } else {
        this.usageService.clear();
      }
    });
  }

  /** Reload usage history + the backend meter summary for a subscription. */
  private refresh(subscriptionId: number): void {
    this.usageService.loadBySubscription(subscriptionId);
    this.usageService.loadSummary(subscriptionId);
  }

  /** Generate a burst of `apiCalls` against the selected subscription. */
  generate(apiCalls: number): void {
    const id = this.selectedId();
    if (id == null || this.busy()) {
      return;
    }
    this.busy.set(true);
    this.usageService
      .record({
        subscriptionId: id,
        meterId: null,
        apiCalls,
        activeUsers: Math.max(1, Math.round(apiCalls / 100)),
        storageGb: 0,
      })
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.refresh(id);
        },
        error: (err) => {
          this.busy.set(false);
          this.toast.error(
            this.backendMessage(err, 'Could not generate usage. Please try again.'),
          );
        },
      });
  }

  /** Continuous traffic: a steady 25-call burst every second until stopped. */
  start(): void {
    const id = this.selectedId();
    if (id == null || this.running()) {
      return;
    }
    this.running.set(true);
    this.intervalId = setInterval(() => {
      this.usageService
        .record({
          subscriptionId: id,
          meterId: null,
          apiCalls: 25,
          activeUsers: 1,
          storageGb: 0,
        })
        .subscribe({
          next: () => this.refresh(id),
          error: (err) => {
            this.stop();
            this.toast.error(
              this.backendMessage(err, 'Continuous traffic stopped.'),
            );
          },
        });
    }, 1000);
  }

  /** Stop continuous traffic and clear the timer. */
  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.running.set(false);
  }

  /** Reset Demo — clears all usage for the selected subscription. */
  reset(): void {
    const id = this.selectedId();
    if (id == null) {
      return;
    }
    this.stop();
    this.busy.set(true);
    this.usageService.reset(id).subscribe({
      next: () => {
        this.busy.set(false);
        this.toast.success('Usage reset.');
        this.refresh(id);
      },
      error: (err) => {
        this.busy.set(false);
        this.toast.error(
          this.backendMessage(err, 'Could not reset usage. Please try again.'),
        );
      },
    });
  }

  subLabel(s: SubscriptionResponse): string {
    return `${s.planName} · ${s.serviceName} (${s.status})`;
  }

  /** Prefer the backend's real error message (e.g. the 409 reason) over a generic one. */
  private backendMessage(err: unknown, fallback: string): string {
    const msg = (err as { error?: { message?: string } })?.error?.message;
    return msg && msg.trim() ? msg : fallback;
  }
}
