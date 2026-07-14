import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Visual tone of a status badge. */
export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

/**
 * Generic status pill (the shared ui-badge). Pass any status string; the tone
 * is derived from well-known status keywords (active/paid -> success,
 * trial/pending -> info/warning, cancelled/failed/overdue -> danger, ...).
 * Override with an explicit `tone` when needed.
 */
@Component({
  selector: 'app-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge badge--{{ resolvedTone() }}">{{ label() }}</span>`,
  styles: [
    `
      .badge {
        display: inline-block;
        padding: 2px 10px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 600;
        text-transform: capitalize;
        white-space: nowrap;
      }
      .badge--success { background: #e6f4ea; color: #1b5e20; }
      .badge--warning { background: #fff4e5; color: #8a5300; }
      .badge--danger  { background: #fdecea; color: #b71c1c; }
      .badge--info    { background: #e3e7ff; color: #3f51b5; }
      .badge--neutral { background: #eef1f5; color: #445; }
    `,
  ],
})
export class StatusBadge {
  /** The raw status string (any casing). */
  readonly status = input.required<string>();
  /** Explicit tone override; when omitted it is derived from `status`. */
  readonly tone = input<BadgeTone | null>(null);

  readonly label = computed(() => (this.status() ?? '').replace(/_/g, ' '));

  readonly resolvedTone = computed<BadgeTone>(() => {
    const explicit = this.tone();
    if (explicit) {
      return explicit;
    }
    const s = (this.status() ?? '').toLowerCase();
    if (['active', 'paid', 'completed', 'success', 'succeeded', 'resolved'].includes(s)) {
      return 'success';
    }
    if (['trial', 'pending', 'processing', 'open', 'medium'].includes(s)) {
      return 'info';
    }
    if (['overdue', 'past_due', 'in_progress', 'high'].includes(s)) {
      return 'warning';
    }
    if (['cancelled', 'canceled', 'expired', 'failed', 'inactive', 'suspended', 'urgent'].includes(s)) {
      return 'danger';
    }
    return 'neutral';
  });
}
