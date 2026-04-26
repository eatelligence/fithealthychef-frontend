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
  selector: 'app-login-page',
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
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss'
})
export class LoginPage {
  private readonly authStateService = inject(AuthStateService);
  private readonly router = inject(Router);

  email = '';
  password = '';

  readonly submitting = signal(false);

  submit(): void {
    if (!this.email.trim() || !this.password.trim()) {
      return;
    }

    this.submitting.set(true);

    this.authStateService.login(
      {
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
