import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
} from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  SubscriptionService,
  TrialStatusResponse,
} from '@subscript-frontend/core';
import { StatusBadge } from '@subscript-frontend/shared';

export interface TrialStatusDialogData {
  subscriptionId: number;
}

/**
 * Trial status dialog — shows GET /api/subscriptions/{id}/trial-status:
 * days remaining, trial end date, and per-meter usage against limits.
 */
@Component({
  selector: 'app-trial-status-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatProgressSpinnerModule,
    StatusBadge,
  ],
  templateUrl: './trial-status-dialog.html',
  styleUrl: './trial-status-dialog.scss',
})
export class TrialStatusDialog {
  private readonly data = inject<TrialStatusDialogData>(MAT_DIALOG_DATA);
  private readonly subs = inject(SubscriptionService);

  readonly trial = signal<TrialStatusResponse | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.subs.getTrialStatus(this.data.subscriptionId).subscribe({
      next: (status) => {
        this.trial.set(status);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Could not load trial status. Please try again.');
      },
    });
  }

  /** Percent of the max limit consumed (0–100), or null when no limit. */
  usagePercent(consumed: number, maxLimit: number | null): number | null {
    if (!maxLimit || maxLimit <= 0) {
      return null;
    }
    return Math.min(100, Math.round((consumed / maxLimit) * 100));
  }
}
