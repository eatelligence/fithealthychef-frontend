import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { SiteHeaderComponent } from '../../../../layout/components/site-header/site-header.component';
import { SystemNotificationComponent } from '../../../../shared/ui/system-notification/system-notification.component';
import { HomeFooterComponent } from '../../../home/components/home-footer/home-footer.component';
import { AuthStateService } from '../../data-access/auth-state.service';
import { AccountDisabledStateService } from '../../../../core/services/account-disabled-state.service';

@Component({
  selector: 'app-account-disabled-page',
  standalone: true,
  imports: [
    IonContent,
    SiteHeaderComponent,
    SystemNotificationComponent,
    HomeFooterComponent
  ],
  templateUrl: './account-disabled.page.html',
  styleUrl: './account-disabled.page.scss'
})
export class AccountDisabledPage implements OnInit {
  private readonly authStateService = inject(AuthStateService);
  private readonly accountDisabledStateService = inject(AccountDisabledStateService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.authStateService.ensureSessionRestored().subscribe(user => {
      if (user?.active) {
        this.router.navigateByUrl('/account');
        return;
      }

      if (user) {
        this.authStateService.clearDisabledSession();
      }
    });
  }

  get message(): string {
    return this.accountDisabledStateService.message() ??
      'Your account has been disabled. Please contact an administrator.';
  }

  logout(): void {
    this.authStateService.logout(undefined, '/');
  }
}
