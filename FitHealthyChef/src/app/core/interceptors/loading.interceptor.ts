import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoadingStateService } from '../services/loading-state.service';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingStateService = inject(LoadingStateService);

  loadingStateService.start();

  return next(req).pipe(
    finalize(() => loadingStateService.stop())
  );
};
