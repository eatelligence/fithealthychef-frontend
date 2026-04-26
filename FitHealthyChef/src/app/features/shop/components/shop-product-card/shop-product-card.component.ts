import { Component, Input, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Product } from '../../../../shared/models/product.model';
import {DecimalPipe} from "@angular/common";
import { AuthStateService } from '../../../auth/data-access/auth-state.service';
import { CartService } from '../../../cart/data-access/cart.service';
import { CartStateService } from '../../../cart/data-access/cart-state.service';
import { NotificationService } from '../../../../core/services/notification.service';

@Component({
  selector: 'app-shop-product-card',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  templateUrl: './shop-product-card.component.html',
  styleUrl: './shop-product-card.component.scss'
})
export class ShopProductCardComponent {
  private readonly authStateService = inject(AuthStateService);
  private readonly cartService = inject(CartService);
  private readonly cartStateService = inject(CartStateService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  @Input({ required: true }) product!: Product;

  quantity = 1;
  addingToCart = false;

  get productTypeLabel(): string {
    switch (this.product.type) {
      case 'CUSTOM_MEAL':
        return 'Custom Meal';
      case 'BUNDLE':
        return 'Bundle';
      case 'SIMPLE_PRODUCT':
        return 'Single Meal';
    }
  }

  get canDirectAdd(): boolean {
    return this.product.type === 'SIMPLE_PRODUCT' || this.product.type === 'BUNDLE';
  }

  get detailCtaLabel(): string {
    if (this.product.type === 'CUSTOM_MEAL') {
      return 'Customize Meal';
    }

    return this.product.type === 'BUNDLE' ? 'View Bundle' : 'Details';
  }

  get quickPurchaseMode(): 'SINGLE' | 'SUBSCRIPTION' {
    return this.product.singlePurchaseAvailable ? 'SINGLE' : 'SUBSCRIPTION';
  }

  get quickSubscriptionDurationWeeks(): number | null {
    return this.quickPurchaseMode === 'SUBSCRIPTION' ? 1 : null;
  }

  get canQuickAdd(): boolean {
    return (
      this.canDirectAdd &&
      this.product.active &&
      (this.product.singlePurchaseAvailable || this.product.subscriptionAvailable)
    );
  }

  get productLink(): string[] {
    return ['/product-detail', this.product.slug];
  }

  increaseQuantity(): void {
    this.quantity += 1;
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity -= 1;
    }
  }

  addToCart(): void {
    if (!this.canQuickAdd || this.addingToCart) {
      return;
    }

    if (!this.authStateService.isAuthenticated()) {
      this.notificationService.show('Please log in to add meals to your cart.', 'info', 5000);
      this.router.navigateByUrl('/login');
      return;
    }

    this.addingToCart = true;

    this.cartService.addSimpleProduct({
      productId: this.product.id,
      quantity: this.quantity,
      purchaseMode: this.quickPurchaseMode,
      subscriptionDurationWeeks: this.quickSubscriptionDurationWeeks,
      promoCode: null,
      promoDiscountPercent: 0
    }).subscribe({
      next: () => {
        this.cartStateService.refreshCart();
        this.notificationService.show('Product added to cart.', 'success');
        this.addingToCart = false;
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to add product to cart.',
          'error',
          5000
        );
        this.addingToCart = false;
      }
    });
  }
}
