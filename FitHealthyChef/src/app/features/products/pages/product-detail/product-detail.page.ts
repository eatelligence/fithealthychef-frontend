import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

import { ProductService } from '../../data-access/product.service';
import { Product } from '../../../../shared/models/product.model';
import { SiteHeaderComponent } from '../../../../layout/components/site-header/site-header.component';
import { SystemNotificationComponent } from '../../../../shared/ui/system-notification/system-notification.component';
import { HomeFooterComponent } from '../../../home/components/home-footer/home-footer.component';
import { CartService } from '../../../cart/data-access/cart.service';
import { CartStateService } from '../../../cart/data-access/cart-state.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { AuthStateService } from '../../../auth/data-access/auth-state.service';
import { MealBuilderFormComponent } from '../../../meal-builder/components/meal-builder-form/meal-builder-form.component';
import { MealBuilderStateService } from '../../../meal-builder/data-access/meal-builder-state.service';
import { MealService } from '../../../meal-builder/data-access/meal.service';
import { MealCalculationResponse } from '../../../meal-builder/models/meal-response.model';
import { SaveMealConfigurationRequest } from '../../../meal-builder/models/meal-request.model';

@Component({
  selector: 'app-product-detail-page',
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    SiteHeaderComponent,
    SystemNotificationComponent,
    HomeFooterComponent,
    MealBuilderFormComponent
  ],
  templateUrl: './product-detail.page.html',
  styleUrl: './product-detail.page.scss'
})
export class ProductDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly cartStateService = inject(CartStateService);
  private readonly notificationService = inject(NotificationService);
  private readonly authStateService = inject(AuthStateService);
  private readonly mealBuilderStateService = inject(MealBuilderStateService);
  private readonly mealService = inject(MealService);

  readonly defaultSubscriptionWeeks = 1;

  loading = true;
  error = '';
  submitting = false;

  product: Product | null = null;
  quantity = 1;
  calculation: MealCalculationResponse | null = null;
  pendingRequest: SaveMealConfigurationRequest | null = null;

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');

    if (!slug) {
      this.error = 'Product not found.';
      this.loading = false;
      return;
    }

    this.productService.getProductBySlug(slug).subscribe({
      next: product => {
        this.product = product;
        this.loading = false;
      },
      error: err => {
        console.error(err);
        this.error = err?.error?.message ?? 'Failed to load product.';
        this.loading = false;
      }
    });
  }

  get isCustomMeal(): boolean {
    return this.product?.type === 'CUSTOM_MEAL';
  }

  get productTypeLabel(): string {
    if (this.product?.type === 'CUSTOM_MEAL') {
      return 'Custom Meal';
    }

    if (this.product?.type === 'BUNDLE') {
      return 'Bundle';
    }

    return 'Ready Meal';
  }

  get defaultPurchaseMode(): 'SINGLE' | 'SUBSCRIPTION' {
    if (!this.product?.singlePurchaseAvailable) {
      return 'SUBSCRIPTION';
    }

    return 'SINGLE';
  }

  get defaultSubscriptionDurationWeeks(): number | null {
    return this.defaultPurchaseMode === 'SUBSCRIPTION' ? this.defaultSubscriptionWeeks : null;
  }

  get unitPrice(): number {
    if (!this.product) {
      return 0;
    }

    return this.isCustomMeal
      ? (this.calculation?.totalPrice ?? this.product.basePrice)
      : this.product.basePrice;
  }

  get subtotal(): number {
    return this.unitPrice * this.quantity;
  }

  get canAddToCart(): boolean {
    if (!this.product) {
      return false;
    }

    return this.isCustomMeal ? !!this.pendingRequest : true;
  }

  onCalculationChange(calculation: MealCalculationResponse | null): void {
    this.calculation = calculation;
  }

  onRequestChange(request: SaveMealConfigurationRequest | null): void {
    this.pendingRequest = request;
    this.syncPendingBuild();
  }

  increaseQuantity(): void {
    this.quantity += 1;
    this.syncPendingBuild();
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity -= 1;
      this.syncPendingBuild();
    }
  }

  addToCart(): void {
    if (!this.product || this.submitting) {
      return;
    }

    if (!this.authStateService.isAuthenticated()) {
      if (this.isCustomMeal && this.pendingRequest) {
        this.syncPendingBuild();
      }

      this.notificationService.show('Please log in to add this product to your cart.', 'info', 5000);
      this.router.navigateByUrl('/login');
      return;
    }

    this.submitting = true;

    if (this.isCustomMeal) {
      if (!this.pendingRequest) {
        this.notificationService.show('Complete the meal builder before adding to cart.', 'warning', 4000);
        this.submitting = false;
        return;
      }

      this.mealService.saveMealConfiguration(this.pendingRequest).subscribe({
        next: configuration => {
          this.cartService.addCustomMeal({
            productId: this.product!.id,
            mealConfigurationId: configuration.id,
            quantity: this.quantity,
            purchaseMode: this.defaultPurchaseMode,
            subscriptionDurationWeeks: this.defaultSubscriptionDurationWeeks,
            promoCode: null,
            promoDiscountPercent: 0
          }).subscribe({
            next: () => {
              this.cartStateService.refreshCart();
              this.mealBuilderStateService.clearPendingBuild();
              this.notificationService.show('Custom meal added to cart.', 'success');
              this.submitting = false;
              this.router.navigateByUrl('/cart');
            },
            error: err => {
              console.error(err);
              this.notificationService.show(
                err?.error?.message ?? 'Failed to add custom meal to cart.',
                'error',
                5000
              );
              this.submitting = false;
            }
          });
        },
        error: err => {
          console.error(err);
          this.notificationService.show(
            err?.error?.message ?? 'Failed to save your custom meal.',
            'error',
            5000
          );
          this.submitting = false;
        }
      });

      return;
    }

    this.cartService.addSimpleProduct({
      productId: this.product.id,
      quantity: this.quantity,
      purchaseMode: this.defaultPurchaseMode,
      subscriptionDurationWeeks: this.defaultSubscriptionDurationWeeks,
      promoCode: null,
      promoDiscountPercent: 0
    }).subscribe({
      next: () => {
        this.cartStateService.refreshCart();
        this.notificationService.show('Product added to cart.', 'success');
        this.submitting = false;
        this.router.navigateByUrl('/cart');
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to add product to cart.',
          'error',
          5000
        );
        this.submitting = false;
      }
    });
  }

  private syncPendingBuild(): void {
    if (!this.pendingRequest || !this.product || !this.isCustomMeal) {
      return;
    }

    this.mealBuilderStateService.setPendingBuild({
      productId: this.product.id,
      items: this.pendingRequest.items,
      quantity: this.quantity,
      purchaseMode: this.defaultPurchaseMode,
      subscriptionDurationWeeks: this.defaultSubscriptionDurationWeeks,
      promoCode: null,
      promoDiscountPercent: 0
    });
  }
}
