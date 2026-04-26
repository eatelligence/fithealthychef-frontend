import { computed, Injectable, signal } from '@angular/core';

const DEFAULT_DISABLED_MESSAGE = 'Your account has been disabled. Please contact an administrator.';

@Injectable({
  providedIn: 'root'
})
export class AccountDisabledStateService {
  private readonly messageSignal = signal<string | null>(null);

  readonly message = this.messageSignal.asReadonly();
  readonly isDisabled = computed(() => !!this.messageSignal());

  markDisabled(message?: string | null): void {
    this.messageSignal.set(message?.trim() || DEFAULT_DISABLED_MESSAGE);
  }

  clear(): void {
    this.messageSignal.set(null);
  }
}
