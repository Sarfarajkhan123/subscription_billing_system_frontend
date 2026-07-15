import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  CustomerService,
  SubscriptionResponse,
  SubscriptionService,
} from '@subscript-frontend/core';
import { openConfirm, StatusBadge, ToastService } from '@subscript-frontend/shared';
import { SubscribeDialog } from '../subscribe-dialog/subscribe-dialog';
import { UpgradeDialog } from '../upgrade-dialog/upgrade-dialog';
import { TrialStatusDialog } from '../trial-status-dialog/trial-status-dialog';

/**
 * My Subscriptions — the customer's subscription list with subscribe / upgrade /
 * cancel / trial-status actions. Gated to customer / support / it_admin.
 *
 * customerId is not in the login response, so it is resolved from
 * GET /api/customers/me via CustomerService, then used to load the list.
 */
@Component({
  selector: 'app-subscriptions-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CurrencyPipe,
    DatePipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    StatusBadge,
  ],
  templateUrl: './subscriptions-list.html',
  styleUrl: './subscriptions-list.scss',
})
export class SubscriptionsList {
  private readonly customers = inject(CustomerService);
  private readonly subs = inject(SubscriptionService);
  private readonly dialog = inject(MatDialog);
  private readonly toast = inject(ToastService);

  private readonly customerId = signal<number | null>(null);

  readonly subscriptions = this.subs.subscriptions;
  readonly loading = this.subs.loading;
  readonly error = this.subs.error;
  readonly cancellingId = signal<number | null>(null);

  constructor() {
    this.customers.loadMe();
    // Once the profile (and thus customerId) is available, load subscriptions.
    effect(() => {
      const profile = this.customers.profile();
      if (profile && this.customerId() !== profile.customerId) {
        this.customerId.set(profile.customerId);
        this.subs.loadByCustomer(profile.customerId);
      }
    });
  }

  retry(): void {
    const id = this.customerId();
    if (id) {
      this.subs.loadByCustomer(id);
    } else {
      this.customers.loadMe();
    }
  }

  /** True when the subscription can still be cancelled. */
  isCancellable(sub: SubscriptionResponse): boolean {
    return sub.status === 'active' || sub.status === 'trial';
  }

  openSubscribe(): void {
    const customerId = this.customerId();
    if (customerId == null) {
      this.toast.error('Your profile is still loading — please try again in a moment.');
      return;
    }
    this.dialog.open(SubscribeDialog, {
      width: '760px',
      autoFocus: false,
      data: { customerId },
    });
  }

  openUpgrade(sub: SubscriptionResponse): void {
    this.dialog.open(UpgradeDialog, {
      width: '760px',
      autoFocus: false,
      data: { subscription: sub },
    });
  }

  openTrialStatus(sub: SubscriptionResponse): void {
    this.dialog.open(TrialStatusDialog, {
      width: '520px',
      autoFocus: false,
      data: { subscriptionId: sub.subscriptionId },
    });
  }

  async cancel(sub: SubscriptionResponse): Promise<void> {
    const confirmed = await openConfirm(this.dialog, {
      title: 'Cancel subscription?',
      message: `This will cancel your "${sub.planName}" subscription. You can resubscribe later.`,
      confirmText: 'Cancel subscription',
      cancelText: 'Keep it',
      confirmColor: 'warn',
      icon: 'warning',
    });
    if (!confirmed) {
      return;
    }

    this.cancellingId.set(sub.subscriptionId);
    this.subs.cancel(sub.subscriptionId).subscribe({
      next: () => {
        this.cancellingId.set(null);
        this.toast.success('Subscription cancelled.');
      },
      error: () => {
        this.cancellingId.set(null);
        this.toast.error('Could not cancel the subscription. Please try again.');
      },
    });
  }
}
