import { Component, inject, OnInit } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import {
  IonContent,
  IonIcon,
  IonMenu,
  IonMenuToggle
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  bagHandleOutline,
  calendarClearOutline,
  cartOutline,
  closeOutline,
  logOutOutline,
  personOutline,
  receiptOutline,
  restaurantOutline,
  settingsOutline,
  sparklesOutline,
  storefrontOutline
} from 'ionicons/icons';
import { RouterLink } from '@angular/router';
import { CartStateService } from '../../../features/cart/data-access/cart-state.service';
import { AuthStateService } from '../../../features/auth/data-access/auth-state.service';

@Component({
  selector: 'app-side-drawer-menu',
  standalone: true,
  imports: [IonMenu, IonContent, IonMenuToggle, IonIcon, RouterLink, DecimalPipe],
  templateUrl: './side-drawer-menu.component.html',
  styleUrl: './side-drawer-menu.component.scss'
})
export class SideDrawerMenuComponent implements OnInit {
  readonly primaryLinks = [
    {
      label: 'Shop Meals',
      href: '/shop',
      icon: 'storefront-outline'
    },
    {
      label: 'Build Custom Meal',
      href: '/product-detail/build-your-custom-meal',
      icon: 'restaurant-outline'
    },
    {
      label: 'Meal Plan',
      href: '/meal-plan',
      icon: 'calendar-clear-outline'
    },
    {
      label: 'Cart',
      href: '/cart',
      icon: 'cart-outline'
    }
  ];

  readonly accountLinks = [
    {
      label: 'My Account',
      href: '/account',
      icon: 'person-outline'
    },
    {
      label: 'My Orders',
      href: '/orders',
      icon: 'receipt-outline'
    }
  ];

  readonly adminLinks = [
    {
      label: 'Admin Database',
      href: '/admin/database',
      icon: 'settings-outline'
    },
    {
      label: 'Admin Orders',
      href: '/admin/orders',
      icon: 'bag-handle-outline'
    }
  ];

  constructor() {
    addIcons({
      bagHandleOutline,
      calendarClearOutline,
      cartOutline,
      closeOutline,
      logOutOutline,
      personOutline,
      receiptOutline,
      restaurantOutline,
      settingsOutline,
      sparklesOutline,
      storefrontOutline
    });
  }

  ngOnInit(): void {
    if (this.authStateService.isAuthenticated()) {
      this.cartStateService.loadCart();
    }
  }

  private readonly cartStateService = inject(CartStateService);
  private readonly authStateService = inject(AuthStateService);

  get isAuthenticated(): boolean {
    return this.authStateService.isAuthenticated();
  }

  get currentUser() {
    return this.authStateService.currentUser();
  }

  get isStaff(): boolean {
    const roles = this.currentUser?.roles ?? [];
    return roles.includes('MODERATOR') || roles.includes('ADMIN');
  }

  get cart() {
    return this.cartStateService.cart();
  }

  get itemCount(): number {
    return this.cartStateService.itemCount;
  }

  get cartTotal(): number {
    return this.cart?.totalAmount ?? 0;
  }

  logout(): void {
    this.authStateService.logout();
  }
}
