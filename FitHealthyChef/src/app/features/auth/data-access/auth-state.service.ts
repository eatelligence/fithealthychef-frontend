import { HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import {
  Observable,
  catchError,
  finalize,
  of,
  shareReplay,
  switchMap,
  tap
} from 'rxjs';

import { AuthService } from './auth.service';
import { TokenService } from '../../../core/services/token.service';
import { NotificationService } from '../../../core/services/notification.service';
import { AccountDisabledStateService } from '../../../core/services/account-disabled-state.service';
import { MealBuilderStateService } from '../../meal-builder/data-access/meal-builder-state.service';
import { MealService } from '../../meal-builder/data-access/meal.service';
import { CartService } from '../../cart/data-access/cart.service';
import { CartStateService } from '../../cart/data-access/cart-state.service';

import {
  AuthResponse,
  ChangePasswordRequest,
  LoginRequest,
  MeResponse,
  RegisterRequest,
  UpdateMeRequest
} from '../models/auth.models';

@Injectable({
  providedIn: 'root'
})
export class AuthStateService {
  private readonly authService = inject(AuthService);
  private readonly tokenService = inject(TokenService);
  private readonly notificationService = inject(NotificationService);
  private readonly accountDisabledStateService = inject(AccountDisabledStateService);
  private readonly router = inject(Router);
  private readonly mealBuilderStateService = inject(MealBuilderStateService);
  private readonly mealService = inject(MealService);
  private readonly cartStateService = inject(CartStateService);
  private readonly cartService = inject(CartService);

  private readonly currentUserSignal = signal<MeResponse | null>(null);
  private restoreSessionRequest$: Observable<MeResponse | null> | null = null;

  readonly currentUser = this.currentUserSignal.asReadonly();

  readonly loading = signal(false);
  readonly sessionChecked = signal(false);
  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly isAccountDisabled = this.accountDisabledStateService.isDisabled;
  readonly passwordChangeRecommended = computed(
    () => this.currentUser()?.passwordChangeRecommended ?? false
  );

  /**
   * Usa refresh() per ripristinare la sessione all'avvio app.
   * È il merge della logica restoreSession() della versione semplice.
   */
  restoreSession(): void {
    this.ensureSessionRestored().subscribe();
  }

  ensureSessionRestored(): Observable<MeResponse | null> {
    if (this.sessionChecked()) {
      return of(this.currentUser());
    }

    if (this.restoreSessionRequest$) {
      return this.restoreSessionRequest$;
    }

    this.sessionChecked.set(false);
    this.loading.set(true);

    this.restoreSessionRequest$ = this.authService.refresh().pipe(
      switchMap(response => this.resolveAuthResponse(response)),
      tap(user => this.currentUserSignal.set(user)),
      catchError(err => {
        console.error('Session restore failed', err);
        if (this.isAccountDisabledError(err)) {
          this.handleAccountDisabled(err?.error?.message);
          return of(null);
        }

        this.clearSession();
        return of(null);
      }),
      finalize(() => {
        this.loading.set(false);
        this.sessionChecked.set(true);
        this.restoreSessionRequest$ = null;
      }),
      shareReplay(1)
    );

    return this.restoreSessionRequest$;
  }

  /**
   * Utile se vuoi solo idratare l'utente corrente partendo dal token già presente.
   */
  hydrateUser(): void {
    if (!this.tokenService.getToken()) {
      this.currentUserSignal.set(null);
      return;
    }

    this.loading.set(true);

    this.authService.getMe()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: user => this.currentUserSignal.set(user),
        error: err => {
          console.error('Failed to hydrate user', err);
          this.tokenService.clearToken();
          this.currentUserSignal.set(null);
        }
      });
  }

  login(payload: LoginRequest, onDone?: () => void): void {
    this.loading.set(true);

    this.authService.login(payload)
      .pipe(
        switchMap(response => this.resolveAuthResponse(response)),
        tap(user => this.currentUserSignal.set(user)),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: user => {
          this.sessionChecked.set(true);
          this.accountDisabledStateService.clear();

          if (!user.active) {
            this.handleAccountDisabled(undefined, onDone);
            return;
          }

          this.handlePostAuthSideEffects(user, onDone);
          this.notificationService.show('Login successful.', 'success');
        },
        error: err => {
          console.error('Login failed', err);
          if (this.isAccountDisabledError(err)) {
            this.handleAccountDisabled(err?.error?.message, onDone);
            return;
          }

          this.notificationService.show(
            err?.error?.message ?? 'Login failed.',
            'error',
            5000
          );
          onDone?.();
        }
      });
  }

  register(payload: RegisterRequest, onDone?: () => void): void {
    this.loading.set(true);

    this.authService.register(payload)
      .pipe(
        switchMap(response => this.resolveAuthResponse(response)),
        tap(user => this.currentUserSignal.set(user)),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: user => {
          this.sessionChecked.set(true);
          this.accountDisabledStateService.clear();

          if (!user.active) {
            this.handleAccountDisabled(undefined, onDone);
            return;
          }

          this.handlePostAuthSideEffects(user, onDone);
          this.notificationService.show('Account created successfully.', 'success');
        },
        error: err => {
          console.error('Register failed', err);
          if (this.isAccountDisabledError(err)) {
            this.handleAccountDisabled(err?.error?.message, onDone);
            return;
          }

          this.notificationService.show(
            err?.error?.message ?? 'Registration failed.',
            'error',
            5000
          );
          onDone?.();
        }
      });
  }

  logout(onDone?: () => void, redirectTo = '/'): void {
    this.authService.logout().subscribe({
      next: () => {
        this.clearSession();
        this.accountDisabledStateService.clear();
        this.router.navigateByUrl(redirectTo);
        onDone?.();
      },
      error: err => {
        console.error('Logout failed, clearing local session anyway', err);
        this.clearSession();
        this.accountDisabledStateService.clear();
        this.router.navigateByUrl(redirectTo);
        onDone?.();
      }
    });
  }

  updateMe(
    payload: UpdateMeRequest,
    onSuccess?: () => void,
    onError?: () => void
  ): void {
    this.loading.set(true);

    this.authService.updateMe(payload)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: me => {
          this.currentUserSignal.set(me);
          this.notificationService.show('Account details updated.', 'success');
          onSuccess?.();
        },
        error: err => {
          console.error('Update me failed', err);
          this.notificationService.show(
            err?.error?.message ?? 'Failed to update account details.',
            'error',
            5000
          );
          onError?.();
        }
      });
  }

  changePassword(
    payload: ChangePasswordRequest,
    onSuccess?: () => void,
    onError?: () => void
  ): void {
    this.loading.set(true);

    this.authService.changePassword(payload)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.notificationService.show('Password updated successfully.', 'success');
          this.hydrateUser();
          onSuccess?.();
        },
        error: err => {
          console.error('Change password failed', err);
          this.notificationService.show(
            err?.error?.message ?? 'Failed to update password.',
            'error',
            5000
          );
          onError?.();
        }
      });
  }

  private resolveAuthResponse(response: AuthResponse): Observable<MeResponse> {
    this.tokenService.setToken(response.accessToken);

    /**
     * Merge importante:
     * - se il backend restituisce già me nel payload auth, lo usiamo subito
     * - poi eventuale getMe() lo evitiamo se non serve
     */
    if (response.me) {
      return of(response.me);
    }

    return this.authService.getMe();
  }

  clearDisabledSession(): void {
    this.clearSession();
  }

  private handleAccountDisabled(message?: string | null, onDone?: () => void): void {
    this.accountDisabledStateService.markDisabled(message);
    this.clearDisabledSession();
    this.notificationService.show(
      this.accountDisabledStateService.message() ?? 'Your account has been disabled. Please contact an administrator.',
      'warning',
      7000
    );
    this.router.navigateByUrl('/account-disabled');
    onDone?.();
  }

  private isAccountDisabledError(err: HttpErrorResponse): boolean {
    return err?.status === 403 && err?.error?.code === 'ACCOUNT_DISABLED';
  }

  private handlePostAuthSideEffects(user: MeResponse, onDone?: () => void): void {
    if (user.passwordChangeRecommended) {
      this.notificationService.show(
        'For security reasons, we recommend updating your password.',
        'warning',
        7000
      );
    }

    const pendingMeal = this.mealBuilderStateService.getPendingBuild();

    if (!pendingMeal) {
      onDone?.();
      return;
    }

    this.mealService.saveMealConfiguration({
      productId: pendingMeal.productId,
      items: pendingMeal.items
    }).subscribe({
      next: savedConfiguration => {
        this.cartService.addCustomMeal({
          productId: pendingMeal.productId,
          mealConfigurationId: savedConfiguration.id,
          quantity: pendingMeal.quantity,
          purchaseMode: pendingMeal.purchaseMode,
          subscriptionDurationWeeks: pendingMeal.subscriptionDurationWeeks,
          promoCode: pendingMeal.promoCode,
          promoDiscountPercent: pendingMeal.promoDiscountPercent
        }).subscribe({
          next: () => {
            this.cartStateService.refreshCart();
            this.mealBuilderStateService.clearPendingBuild();
            this.notificationService.show('Custom meal added to cart.', 'success');
            this.router.navigateByUrl('/cart');
            onDone?.();
          },
          error: err => {
            console.error('Failed to add pending meal to cart after auth', err);
            this.notificationService.show(
              err?.error?.message ?? 'Failed to add custom meal to cart.',
              'error',
              5000
            );
            this.router.navigateByUrl('/account');
            onDone?.();
          }
        });
      },
      error: err => {
        console.error('Failed to save pending meal after auth', err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to save your custom meal.',
          'error',
          5000
        );
        this.router.navigateByUrl('/account');
        onDone?.();
      }
    });
  }

  private clearSession(): void {
    this.tokenService.clearToken();
    this.currentUserSignal.set(null);
    this.sessionChecked.set(true);
  }
}
