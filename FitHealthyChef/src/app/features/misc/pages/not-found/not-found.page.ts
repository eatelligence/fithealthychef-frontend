import { Component, inject } from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { SiteHeaderComponent } from '../../../../layout/components/site-header/site-header.component';
import { SystemNotificationComponent } from '../../../../shared/ui/system-notification/system-notification.component';
import { HomeFooterComponent } from '../../../home/components/home-footer/home-footer.component';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [
    IonContent,
    RouterLink,
    SiteHeaderComponent,
    SystemNotificationComponent,
    HomeFooterComponent
  ],
  templateUrl: './not-found.page.html',
  styleUrl: './not-found.page.scss'
})
export class NotFoundPage {
  private readonly router = inject(Router);

  get requestedPath(): string {
    return this.router.url || '/';
  }
}
