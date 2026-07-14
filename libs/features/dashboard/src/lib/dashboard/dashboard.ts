import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AuthStore } from '@subscript-frontend/core';
import { menuForRole } from '@subscript-frontend/shared';

/**
 * Dashboard landing page: a role-aware welcome, quick links (from the same menu
 * config as the sidebar), and an Overview section.
 *
 * The Overview metrics are shown in a "Backend Pending" state because the
 * GET /api/dashboard response shape is not yet confirmed (only a finance-
 * specific FinanceDashboardResponse exists). No dashboard API is invented here;
 * wire a DashboardService + real tiles once the endpoint/DTO(s) are provided.
 */
@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, MatCardModule, MatIconModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly store = inject(AuthStore);

  readonly user = this.store.currentUser;
  /** Quick-access tiles = the modules this role can see (minus Dashboard itself). */
  readonly tiles = menuForRole(this.store.role()).filter(
    (m) => m.route !== '/dashboard',
  );

  /** Placeholder metric labels shown until GET /api/dashboard is connected. */
  readonly metricPlaceholders = [
    'MRR',
    'ARR',
    'Active subscriptions',
    'Pending payments',
    'Paid invoices',
  ];
}
