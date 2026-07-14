import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/**
 * Reports — PLACEHOLDER page.
 *
 * The backend Reports APIs are not implemented yet, so this shows a
 * "coming soon" state (no mock data, no charts). When the endpoints + DTOs
 * exist, flesh out ReportsService (libs/core) and replace this template with
 * the real stat cards + ngx-charts, keeping this route/component in place.
 */
@Component({
  selector: 'app-reports-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  templateUrl: './reports-page.html',
  styleUrl: './reports-page.scss',
})
export class ReportsPage {}
