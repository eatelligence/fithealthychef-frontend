import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { restaurantOutline, cartOutline, calendarClearOutline } from 'ionicons/icons';
import { filter, map } from 'rxjs/operators';

const HIDDEN_ROUTES = ['/checkout', '/admin', '/login', '/register', '/account-disabled'];

@Component({
  selector: 'app-sticky-cta-bar',
  standalone: true,
  imports: [CommonModule, RouterModule, IonIcon],
  templateUrl: './sticky-cta-bar.component.html',
  styleUrl: './sticky-cta-bar.component.scss'
})
export class StickyCtaBarComponent implements OnInit {
  private readonly router = inject(Router);

  readonly isVisible = signal(false);

  constructor() {
    addIcons({ restaurantOutline, cartOutline, calendarClearOutline });
  }

  ngOnInit(): void {
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(e => (e as NavigationEnd).urlAfterRedirects)
    ).subscribe(url => {
      this.isVisible.set(!HIDDEN_ROUTES.some(r => url.startsWith(r)));
    });

    // Set initial visibility based on current URL
    const currentUrl = this.router.url;
    this.isVisible.set(!HIDDEN_ROUTES.some(r => currentUrl.startsWith(r)));
  }
}
