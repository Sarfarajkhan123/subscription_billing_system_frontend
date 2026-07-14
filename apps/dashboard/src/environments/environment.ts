import { AppEnvironment } from '@subscript-frontend/core';

/**
 * Development environment configuration.
 *
 * This is the ONLY place the backend API URL is defined for local development.
 * Never hardcode the URL anywhere else — library code reads it via the
 * APP_ENVIRONMENT token (provided from here in app.config.ts).
 *
 * The backend is NOT started or connected automatically. Point `apiUrl` at your
 * running Spring Boot instance when you are ready to integrate.
 */
export const environment: AppEnvironment = {
  production: false,
  apiUrl: 'http://localhost:8083/api',
  // Dev convenience: serve canned DTO-shaped data with no backend.
  // Set to false to hit your real Spring Boot API at apiUrl.
  useMocks: true,
};
