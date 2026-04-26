import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { SideDrawerMenuComponent } from './layout/components/side-drawer-menu/side-drawer-menu.component';
import { AuthStateService } from './features/auth/data-access/auth-state.service';
import { AppLoadingIndicatorComponent } from './shared/ui/app-loading-indicator/app-loading-indicator.component';
import { StickyCtaBarComponent } from './shared/ui/sticky-cta-bar/sticky-cta-bar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [IonApp, IonRouterOutlet, SideDrawerMenuComponent, AppLoadingIndicatorComponent, StickyCtaBarComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private readonly authStateService = inject(AuthStateService);

  constructor() {
    //this.authStateService.hydrateUser();
    this.authStateService.restoreSession();
  }
}
