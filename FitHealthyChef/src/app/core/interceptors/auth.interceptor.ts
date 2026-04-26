import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AccountDisabledStateService } from '../services/account-disabled-state.service';
import { TokenService } from '../services/token.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const router = inject(Router);
  const accountDisabledStateService = inject(AccountDisabledStateService);
  const token = tokenService.getToken();

  if (!token) {
    return next(req).pipe(
      catchError(err => handleAccountDisabledError(err, tokenService, accountDisabledStateService, router))
    );
  }

  const cloned = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });

  return next(cloned).pipe(
    catchError(err => handleAccountDisabledError(err, tokenService, accountDisabledStateService, router))
  );
};

function handleAccountDisabledError(
  err: HttpErrorResponse,
  tokenService: TokenService,
  accountDisabledStateService: AccountDisabledStateService,
  router: Router
) {
  if (err?.status === 403 && err?.error?.code === 'ACCOUNT_DISABLED') {
    tokenService.clearToken();
    accountDisabledStateService.markDisabled(err.error.message);
    router.navigateByUrl('/account-disabled');
  }

  return throwError(() => err);
}
