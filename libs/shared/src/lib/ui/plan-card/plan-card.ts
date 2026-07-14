import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { SubscriptionPlan } from '@subscript-frontend/core';

/**
 * Presentational card for a SubscriptionPlan. Reused by the Services detail and
 * Plans pages so plan-card markup lives in exactly one place.
 *
 * Set `subscribable` to show a Subscribe button (used by the customer flow);
 * the parent handles the actual POST via the `subscribe` output.
 */
@Component({
  selector: 'app-plan-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, MatCardModule, MatButtonModule, MatIconModule, MatTooltipModule],
  templateUrl: './plan-card.html',
  styleUrl: './plan-card.scss',
})
export class PlanCard {
  /** The plan to render. */
  readonly plan = input.required<SubscriptionPlan>();
  /** When true, show a Subscribe button. */
  readonly subscribable = input(false);
  /** Disables the Subscribe button (e.g. while a request is in flight). */
  readonly subscribing = input(false);
  /** Label for the CTA button (e.g. "Subscribe", "Switch to this plan"). */
  readonly ctaLabel = input('Subscribe');
  /** When true, show Edit/Delete manage actions (Product Team). */
  readonly manageable = input(false);
  /** Disables the manage buttons while a request is in flight. */
  readonly managing = input(false);

  /** Emitted with the plan id when Subscribe is clicked. */
  readonly subscribe = output<number>();
  /** Emitted when the Edit action is clicked. */
  readonly edit = output<void>();
  /** Emitted when the Delete action is clicked. */
  readonly remove = output<void>();

  /** Features split from the free-form TEXT column (newline or comma separated). */
  readonly features = computed<string[]>(() => {
    const raw = this.plan().features;
    if (!raw) {
      return [];
    }
    return raw
      .split(/\r?\n|,/)
      .map((f) => f.trim())
      .filter(Boolean);
  });

  onSubscribe(): void {
    this.subscribe.emit(this.plan().planId);
  }
}
