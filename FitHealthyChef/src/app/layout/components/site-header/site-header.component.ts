import { Component, HostListener, inject } from '@angular/core';
import { IonIcon, IonMenuToggle } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  personOutline,
  cartOutline,
  menuOutline,
  searchOutline,
  chevronDownOutline,
  callOutline,
  leafOutline,
  nutritionOutline,
  barbellOutline,
  flameOutline
} from 'ionicons/icons';
import { Router, RouterLink } from '@angular/router';
import { ProteinType } from '../../../shared/models/ingredient.model';
import { AuthStateService } from '../../../features/auth/data-access/auth-state.service';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [IonIcon, IonMenuToggle, RouterLink],
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.scss'
})
export class SiteHeaderComponent {
  private readonly router = inject(Router);
  private readonly authStateService = inject(AuthStateService);

  readonly isAuthenticated = this.authStateService.isAuthenticated;

  navLinks = [
    { label: 'F&HC', href: '/' },
    { label: 'Menu', href: '/shop' },
    { label: 'Custom Meals', href: '/product-detail/build-your-custom-meal' },
    { label: 'Meals Plan', href: '/meal-plan' },
    { label: 'Contact', href: '/' }
  ];

  promoItems = [
    'Free Shipping on orders above $100',
    "Special Offer : Get 35% Discount Code 'VEGAN35'",
    'Free Shipping on orders above $100',
    "Special Offer : Get 35% Discount Code 'VEGAN35'",
    'Free Shipping on orders above $100',
    "Special Offer : Get 35% Discount Code 'VEGAN35'"
  ];

  categoryCards: Array<{
    label: string;
    description: string;
    icon: string;
    href: string;
    queryParams: { proteinType: ProteinType };
  }> = [
    {
      label: 'Chicken Meals',
      description: 'Lean high-protein options for everyday meal prep.',
      icon: 'nutrition-outline',
      href: '/shop',
      queryParams: { proteinType: 'CHICKEN' }
    },
    {
      label: 'Fish Meals',
      description: 'Lighter seafood-focused meals and bundles.',
      icon: 'leaf-outline',
      href: '/shop',
      queryParams: { proteinType: 'FISH' }
    },
    {
      label: 'Lamb Meals',
      description: 'Richer premium protein picks for variety.',
      icon: 'flame-outline',
      href: '/shop',
      queryParams: { proteinType: 'LAMB' }
    },
    {
      label: 'Vegan Meals',
      description: 'Plant-based meals and bundles built for performance.',
      icon: 'barbell-outline',
      href: '/shop',
      queryParams: { proteinType: 'VEGAN' }
    }
  ];

  isCategoriesOpen = false;
  private categoriesPinnedOpen = false;

  constructor() {
    addIcons({
      personOutline,
      cartOutline,
      menuOutline,
      searchOutline,
      chevronDownOutline,
      callOutline,
      leafOutline,
      nutritionOutline,
      barbellOutline,
      flameOutline
    });
  }

  get isCategoriesPanelOpen(): boolean {
    return this.isCategoriesOpen || this.categoriesPinnedOpen;
  }

  goToAccount(): void {
    this.router.navigateByUrl(this.isAuthenticated() ? '/account' : '/login');
  }

  goToCart(): void {
    this.router.navigateByUrl('/cart');
  }

  toggleCategories(event: Event): void {
    event.stopPropagation();
    this.categoriesPinnedOpen = !this.categoriesPinnedOpen;
    this.isCategoriesOpen = false;
  }

  openCategories(): void {
    if (window.innerWidth > 860) {
      this.isCategoriesOpen = true;
    }
  }

  closeCategories(): void {
    if (window.innerWidth > 860) {
      this.isCategoriesOpen = false;
    }
  }

  closeCategoriesOnItemClick(): void {
    this.isCategoriesOpen = false;
    this.categoriesPinnedOpen = false;
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    this.isCategoriesOpen = false;
    this.categoriesPinnedOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.isCategoriesOpen = false;
    this.categoriesPinnedOpen = false;
  }
}
