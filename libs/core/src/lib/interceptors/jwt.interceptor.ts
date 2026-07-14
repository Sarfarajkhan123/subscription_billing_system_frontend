import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthStore } from '../auth/auth.store';

/**
 * Attaches `Authorization: Bearer <token>` to every outgoing request when a
 * token is present in the AuthStore.
 *
 * Registered in app.config.ts via:
 *   provideHttpClient(withInterceptors([jwtInterceptor]))
 *
 * Requests made before login (or after logout) simply pass through unchanged —
 * the login/register endpoints don't require a token.
 */
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthStore).getToken();

  if (!token) {
    return next(req);
  }

  const authReq = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  });
  return next(authReq);
};
