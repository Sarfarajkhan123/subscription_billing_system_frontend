import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { APP_ENVIRONMENT, jwtInterceptor } from '@subscript-frontend/core';
import { environment } from '../environments/environment';
import { mockBackendInterceptor } from './dev/mock-backend.interceptor';
import { appRoutes } from './app.routes';

// jwtInterceptor first (attaches the token), then the dev mock only when enabled.
const interceptors = environment.useMocks
  ? [jwtInterceptor, mockBackendInterceptor]
  : [jwtInterceptor];

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(appRoutes, withComponentInputBinding()),
    provideHttpClient(withInterceptors(interceptors)),
    // Required by Angular Material 20 components that still use synthetic
    // animations (e.g. mat-select). NOTE: all @angular/animations providers
    // carry a deprecation hint in 20.2 (native animate.enter/leave is the future
    // direction, removal targeted for v23) but this remains the supported way to
    // enable Material animations today.
    provideAnimations(),
    // Single source of truth for the API URL: the app hands environment.ts to
    // library code via this token. Libraries never import environment.ts directly.
    { provide: APP_ENVIRONMENT, useValue: environment },
  ],
};
