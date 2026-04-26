import { Injectable, signal } from '@angular/core';

export type NotificationType = 'info' | 'success' | 'warning' | 'error';

export interface AppNotification {
  message: string;
  type: NotificationType;
  visible: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  readonly notification = signal<AppNotification | null>(null);

  private timeoutId: number | null = null;

  show(
    message: string,
    type: NotificationType = 'info',
    autoHideMs?: number
  ): void {
    this.clearTimeoutIfNeeded();

    const duration = autoHideMs ?? this.getDefaultDuration(type);

    this.notification.set({
      message: message.trim() || 'Something went wrong.',
      type,
      visible: true
    });

    if (duration > 0) {
      this.timeoutId = window.setTimeout(() => {
        this.hide();
      }, duration);
    }
  }

  hide(): void {
    this.clearTimeoutIfNeeded();
    this.notification.set(null);
  }

  private clearTimeoutIfNeeded(): void {
    if (this.timeoutId !== null) {
      window.clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  private getDefaultDuration(type: NotificationType): number {
    switch (type) {
      case 'success':
        return 3500;
      case 'info':
        return 4500;
      case 'warning':
        return 6500;
      case 'error':
        return 8000;
    }
  }
}
