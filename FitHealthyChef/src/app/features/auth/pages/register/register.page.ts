import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

import { SiteHeaderComponent } from '../../../../layout/components/site-header/site-header.component';
import { SystemNotificationComponent } from '../../../../shared/ui/system-notification/system-notification.component';
import { HomeFooterComponent } from '../../../home/components/home-footer/home-footer.component';
import { AuthStateService } from '../../data-access/auth-state.service';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    SiteHeaderComponent,
    SystemNotificationComponent,
    HomeFooterComponent
  ],
  templateUrl: './register.page.html',
  styleUrl: './register.page.scss'
})
export class RegisterPage {
  private readonly authStateService = inject(AuthStateService);
  private readonly router = inject(Router);

  firstName = '';
  lastName = '';
  phone = '';
  email = '';
  password = '';
  confirmPassword = '';

  readonly submitting = signal(false);

  get passwordsMatch(): boolean {
    return this.password === this.confirmPassword;
  }

  get canSubmit(): boolean {
    return (
      !!this.firstName.trim() &&
      !!this.lastName.trim() &&
      !!this.phone.trim() &&
      !!this.email.trim() &&
      !!this.password.trim() &&
      !!this.confirmPassword.trim() &&
      this.passwordsMatch
    );
  }

  submit(): void {
    if (!this.canSubmit) {
      return;
    }

    this.submitting.set(true);

    this.authStateService.register(
      {
        firstName: this.firstName.trim(),
        lastName: this.lastName.trim(),
        phone: this.phone.trim(),
        email: this.email.trim(),
        password: this.password
      },
      () => {
        this.submitting.set(false);

        const user = this.authStateService.currentUser();

        if (user && user.active) {
          this.router.navigateByUrl('/account');
        }
      }
    );
  }
}
