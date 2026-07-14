import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '../auth/auth.store';
import { UserRole } from '../models';

/**
 * Restricts a route to the given roles. Pairs with the sidebar menu config so
 * a user can never reach a module their role isn't allowed — even by typing
 * the URL directly.
 *
 * - Not authenticated  -> redirect to /login (with returnUrl)
 * - Authenticated, wrong role -> redirect to /dashboard (visible to everyone)
 *
 * Usage: `canActivate: [roleGuard('finance', 'it_admin')]`
 */
export function roleGuard(...allowedRoles: UserRole[]): CanActivateFn {
  return (_route, state) => {
    const auth = inject(AuthStore);
    const router = inject(Router);

    if (!auth.isAuthenticated()) {
      return router.createUrlTree(['/login'], {
        queryParams: { returnUrl: state.url },
      });
    }

    const role = auth.role();
    if (role && allowedRoles.includes(role)) {
      return true;
    }

    return router.createUrlTree(['/dashboard']);
  };
}
