import { InjectionToken } from '@angular/core';

/**
 * Shape of the runtime environment config that the application provides to
 * library code. Mirrors apps/dashboard/src/environments/environment.ts.
 *
 * Library code MUST depend on this token — never import the app's
 * environment.ts directly (that would couple a lib to an app and break Nx
 * module boundaries). The single source of truth for `apiUrl` remains
 * environment.ts; the app wires it into this token in app.config.ts.
 */
export interface AppEnvironment {
  production: boolean;
  /** Base URL for all REST calls, e.g. http://localhost:8083/api */
  apiUrl: string;
  /**
   * When true, a dev-only mock HTTP interceptor answers known endpoints with
   * DTO-shaped canned data (no backend needed). Set false to hit the real API.
   */
  useMocks: boolean;
}

/**
 * DI token carrying the environment config. Provided by the app:
 *   { provide: APP_ENVIRONMENT, useValue: environment }
 * and consumed by services/interceptors:
 *   private readonly env = inject(APP_ENVIRONMENT);
 */
export const APP_ENVIRONMENT = new InjectionToken<AppEnvironment>('APP_ENVIRONMENT');
