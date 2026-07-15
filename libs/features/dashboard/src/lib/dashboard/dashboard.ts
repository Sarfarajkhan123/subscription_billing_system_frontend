import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthStore, DashboardService } from '@subscript-frontend/core';
import { menuForRole } from '@subscript-frontend/shared';

/**
 * Dashboard landing page: a role-aware welcome, quick links (from the same menu
 * config as the sidebar), and — for Finance / IT Admin — live Overview metrics
 * computed by GET /api/dashboard. Other roles see only the welcome + tiles.
 */
@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    CurrencyPipe,
    DecimalPipe,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly store = inject(AuthStore);
  private readonly dashboard = inject(DashboardService);

  readonly user = this.store.currentUser;
  /** Quick-access tiles = the modules this role can see (minus Dashboard itself). */
  readonly tiles = menuForRole(this.store.role()).filter(
    (m) => m.route !== '/dashboard',
  );

  /** Overview metrics are Finance / IT Admin only (they own the underlying data). */
  readonly showMetrics =
    this.store.role() === 'finance' || this.store.role() === 'it_admin';

  readonly metrics = this.dashboard.overview;
  readonly loading = this.dashboard.loading;
  readonly error = this.dashboard.error;

  constructor() {
    if (this.showMetrics) {
      this.dashboard.loadOverview();
    }
  }

  retry(): void {
    this.dashboard.loadOverview();
  }
}
