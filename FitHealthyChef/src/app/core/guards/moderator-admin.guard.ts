import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthStateService } from '../../features/auth/data-access/auth-state.service';
import { AccountDisabledStateService } from '../services/account-disabled-state.service';

export const moderatorAdminGuard: CanActivateFn = () => {
  const authState = inject(AuthStateService);
  const accountDisabledStateService = inject(AccountDisabledStateService);
  const router = inject(Router);

  return authState.ensureSessionRestored().pipe(
    map(user => {
      if (!user) {
        if (accountDisabledStateService.isDisabled()) {
          return router.createUrlTree(['/account-disabled']);
        }

        return router.createUrlTree(['/login']);
      }

      if (!user.active) {
        return router.createUrlTree(['/account-disabled']);
      }

      const roles = user?.roles ?? [];

      if (roles.includes('MODERATOR') || roles.includes('ADMIN')) {
        return true;
      }

      return router.createUrlTree(['/account']);
    })
  );
};
