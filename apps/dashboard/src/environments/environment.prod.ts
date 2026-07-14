import { AppEnvironment } from '@subscript-frontend/core';

/**
 * Production environment configuration.
 *
 * Swapped in for production builds via `fileReplacements` in
 * apps/dashboard/project.json. Update `apiUrl` to your deployed backend
 * base URL before shipping.
 */
export const environment: AppEnvironment = {
  production: true,
  apiUrl: 'http://localhost:8083/api',
  // Never mock in production builds.
  useMocks: false,
};
