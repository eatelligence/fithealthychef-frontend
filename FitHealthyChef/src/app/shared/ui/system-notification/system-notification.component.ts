import { Component, computed, inject } from '@angular/core';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  informationCircleOutline,
  warningOutline,
  alertCircleOutline,
  checkmarkCircleOutline,
  closeOutline
} from 'ionicons/icons';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-system-notification',
  standalone: true,
  imports: [IonIcon],
  templateUrl: './system-notification.component.html',
  styleUrl: './system-notification.component.scss'
})
export class SystemNotificationComponent {
  private readonly notificationService = inject(NotificationService);

  readonly notification = computed(() => this.notificationService.notification());

  constructor() {
    addIcons({
      informationCircleOutline,
      warningOutline,
      alertCircleOutline,
      checkmarkCircleOutline,
      closeOutline
    });
  }

  hide(): void {
    this.notificationService.hide();
  }

  getIcon(type: 'info' | 'success' | 'warning' | 'error'): string {
    switch (type) {
      case 'info':
        return 'information-circle-outline';
      case 'success':
        return 'checkmark-circle-outline';
      case 'warning':
        return 'warning-outline';
      case 'error':
        return 'alert-circle-outline';
    }
  }

  getTitle(type: 'info' | 'success' | 'warning' | 'error'): string {
    switch (type) {
      case 'info':
        return 'Info';
      case 'success':
        return 'Success';
      case 'warning':
        return 'Warning';
      case 'error':
        return 'Error';
    }
  }
}
