import { Injectable } from '@angular/core';

/**
 * Reports data source — PLACEHOLDER.
 *
 * The backend Reports APIs have not been implemented yet, so this service does
 * NOT define any mock contracts or make any HTTP calls. It exists only to keep
 * the feature structure (model + service + component + route) in place.
 *
 * When the Spring Boot Reports endpoints + DTOs are ready:
 *   1. Define the response interfaces in libs/core/.../models/report.model.ts.
 *   2. Add signals (data/loading/error) + a loadReports() here that calls the
 *      real endpoints via `${APP_ENVIRONMENT.apiUrl}/...` (same pattern as the
 *      other services).
 *   3. Replace the placeholder UI in ReportsPage with the real cards/charts.
 */
@Injectable({ providedIn: 'root' })
export class ReportsService {
  // Intentionally empty until the Reports backend exists.
}
