import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular/standalone';
import { concatMap, forkJoin, map, Observable, of, switchMap } from 'rxjs';

import { CartService } from '../../data-access/cart.service';
import { CartStateService } from '../../data-access/cart-state.service';
import { CartItemResponse, CartResponse } from '../../models/cart.models';
import { ProteinType } from '../../../../shared/models/ingredient.model';
import { Product } from '../../../../shared/models/product.model';

import { HomeFooterComponent } from '../../../home/components/home-footer/home-footer.component';
import { SiteHeaderComponent } from '../../../../layout/components/site-header/site-header.component';
import { SystemNotificationComponent } from '../../../../shared/ui/system-notification/system-notification.component';

import { NotificationService } from '../../../../core/services/notification.service';
import { PromoService } from '../../../admin/services/promo.service';
import { MealService } from '../../../meal-builder/data-access/meal.service';
import { IngredientService } from '../../../ingredients/data-access/ingredient.service';
import { ProductService } from '../../../products/data-access/product.service';

type PlanKey = 'ONE_TIME' | 'WEEKLY' | 'TWO_WEEKS' | 'THREE_WEEKS';

interface CartControlsForm {
  planKey: PlanKey;
  promoCode: string;
}

interface CartRebuildItem {
  itemType: CartItemResponse['itemType'];
  productId: string;
  mealConfigurationId: string | null;
  quantity: number;
  purchaseMode: 'SINGLE' | 'SUBSCRIPTION';
  subscriptionDurationWeeks: number | null;
  promoCode: string | null;
  promoDiscountPercent: number;
}

interface SubscriptionPlanOption {
  key: PlanKey;
  title: string;
  subtitle: string;
  purchaseMode: 'SINGLE' | 'SUBSCRIPTION';
  subscriptionDurationWeeks: number | null;
  totalDiscountPercent: number;
}

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [
    IonContent,
    SiteHeaderComponent,
    SystemNotificationComponent,
    HomeFooterComponent,
    DecimalPipe,
    FormsModule
  ],
  templateUrl: './cart.page.html',
  styleUrl: './cart.page.scss'
})
export class CartPage implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly notificationService = inject(NotificationService);
  private readonly cartStateService = inject(CartStateService);
  private readonly promoService = inject(PromoService);
  private readonly mealService = inject(MealService);
  private readonly ingredientService = inject(IngredientService);
  private readonly productService = inject(ProductService);

  cart: CartResponse | null = null;
  products: Product[] = [];
  loading = true;
  applyingControls = false;
  showCheckoutDemoModal = false;

  selectedItemIndex = 0;
  controls: CartControlsForm = {
    planKey: 'ONE_TIME',
    promoCode: ''
  };

  ngOnInit(): void {
    this.loadProducts();
    this.loadCart();
  }

  get selectedItem(): CartItemResponse | null {
    return this.cart?.items[this.selectedItemIndex] ?? null;
  }

  get selectedProduct(): Product | null {
    const productId = this.selectedItem?.productId;
    return this.products.find(product => product.id === productId) ?? null;
  }

  get baseSubscriptionDiscountPercent(): number {
    return this.selectedProduct?.subscriptionDiscountPercent
      ?? (this.selectedItem?.purchaseMode === 'SUBSCRIPTION' ? this.selectedItem.subscriptionDiscountPercent : 0)
      ?? 0;
  }

  get planOptions(): SubscriptionPlanOption[] {
    const options: SubscriptionPlanOption[] = [];

    if (this.canUseSinglePurchase) {
      options.push({
        key: 'ONE_TIME',
        title: 'One Time Purchase',
        subtitle: 'No lock-in, standard price',
        purchaseMode: 'SINGLE',
        subscriptionDurationWeeks: null,
        totalDiscountPercent: 0
      });
    }

    if (this.canUseSubscription) {
      options.push({
        key: 'WEEKLY',
        title: 'Weekly',
        subtitle: `Save ${this.getSubscriptionDiscountLabel(1)}%`,
        purchaseMode: 'SUBSCRIPTION',
        subscriptionDurationWeeks: 1,
        totalDiscountPercent: this.getSubscriptionDiscountLabel(1)
      });
      options.push({
        key: 'TWO_WEEKS',
        title: '2 Weeks',
        subtitle: `Save ${this.getSubscriptionDiscountLabel(2)}%`,
        purchaseMode: 'SUBSCRIPTION',
        subscriptionDurationWeeks: 2,
        totalDiscountPercent: this.getSubscriptionDiscountLabel(2)
      });
      options.push({
        key: 'THREE_WEEKS',
        title: '3 Weeks',
        subtitle: `Save ${this.getSubscriptionDiscountLabel(3)}%`,
        purchaseMode: 'SUBSCRIPTION',
        subscriptionDurationWeeks: 3,
        totalDiscountPercent: this.getSubscriptionDiscountLabel(3)
      });
    }

    return options;
  }

  get selectedPlan(): SubscriptionPlanOption {
    return this.planOptions.find(option => option.key === this.controls.planKey)
      ?? this.planOptions[0]
      ?? {
        key: 'ONE_TIME',
        title: 'One Time Purchase',
        subtitle: 'Standard price',
        purchaseMode: 'SINGLE',
        subscriptionDurationWeeks: null,
        totalDiscountPercent: 0
      };
  }

  get meetsMinimumOrder(): boolean {
    return (this.cart?.totalItems ?? 0) >= 6;
  }

  get remainingItemsToMinimum(): number {
    return Math.max(6 - (this.cart?.totalItems ?? 0), 0);
  }

  get canUseSinglePurchase(): boolean {
    return this.selectedProduct?.singlePurchaseAvailable ?? this.selectedItem?.purchaseMode === 'SINGLE';
  }

  get canUseSubscription(): boolean {
    return this.selectedProduct?.subscriptionAvailable ?? this.selectedItem?.purchaseMode === 'SUBSCRIPTION';
  }

  get totalPromoCodeDiscountAmount(): number {
    return this.cart?.items.reduce((sum, item) => sum + item.promoDiscountAmount, 0) ?? 0;
  }

  loadCart(): void {
    this.loading = true;

    this.cartService.getMyCart().subscribe({
      next: cart => {
        this.cart = cart;
        if (cart.items.length === 0) {
          this.selectedItemIndex = 0;
        } else if (this.selectedItemIndex > cart.items.length - 1) {
          this.selectedItemIndex = 0;
        }
        this.syncControlsFromSelectedItem();
        this.cartStateService.refreshCart();
        this.loading = false;
      },
      error: err => {
        console.error('Failed to load cart', err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to load cart.',
          'error',
          5000
        );
        this.loading = false;
      }
    });
  }

  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: products => {
        this.products = products;
      },
      error: err => {
        console.error('Failed to load product catalog for cart controls', err);
      }
    });
  }

  selectItem(index: number): void {
    this.selectedItemIndex = index;
    this.syncControlsFromSelectedItem();
  }

  changePlan(planKey: PlanKey): void {
    if (!this.selectedItem || this.applyingControls) {
      return;
    }

    this.controls.planKey = planKey;
    this.applyCommercialControls(
      'Purchase option updated.',
      this.selectedItem.promoCode
    );
  }

  applyPromoCode(): void {
    this.applyCommercialControls(
      this.controls.promoCode.trim() ? 'Promo code applied.' : 'Promo code removed.'
    );
  }

  increaseQuantity(index: number, currentQuantity: number): void {
    this.updateQuantity(index, currentQuantity + 1);
  }

  decreaseQuantity(index: number, currentQuantity: number): void {
    if (currentQuantity <= 1) {
      return;
    }

    this.updateQuantity(index, currentQuantity - 1);
  }

  updateQuantity(index: number, quantity: number): void {
    this.cartService.updateItemQuantity(index, { quantity }).subscribe({
      next: () => {
        this.cartStateService.refreshCart();
        this.loadCart();
        this.notificationService.show('Cart updated.', 'success', 2500);
      },
      error: err => {
        console.error('Failed to update cart quantity', err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to update cart quantity.',
          'error',
          5000
        );
      }
    });
  }

  applyCommercialControls(
    successMessage = 'Cart subscription settings updated.',
    promoCodeOverride?: string | null
  ): void {
    if (!this.cart || !this.selectedItem || this.applyingControls) {
      return;
    }

    this.applyingControls = true;
    const promoCodeSource = promoCodeOverride === undefined
      ? this.controls.promoCode
      : (promoCodeOverride ?? '');
    const normalizedPromoCode = promoCodeSource.trim().toUpperCase() || null;
    const selectedPlan = this.selectedPlan;

    this.resolveBasePromoDiscountPercent(this.selectedItem, normalizedPromoCode).pipe(
      switchMap(basePromoDiscountPercent => {
        const rebuiltItems = this.cart!.items.map((item, index) => {
          if (index !== this.selectedItemIndex) {
            return this.toRebuildItem(item);
          }

          return this.toRebuildItem(item, {
            purchaseMode: selectedPlan.purchaseMode,
            subscriptionDurationWeeks: selectedPlan.subscriptionDurationWeeks,
            promoCode: normalizedPromoCode,
            promoDiscountPercent: basePromoDiscountPercent
          });
        });

        return this.rebuildCart(rebuiltItems);
      })
    ).subscribe({
      next: () => {
        this.notificationService.show(successMessage, 'success', 3000);
        this.applyingControls = false;
        this.loadCart();
      },
      error: err => {
        console.error('Failed to update cart commercial controls', err);
        this.notificationService.show(
          err?.error?.message ?? err?.message ?? 'Failed to update cart controls.',
          'error',
          5000
        );
        this.applyingControls = false;
      }
    });
  }

  clearCart(): void {
    this.cartService.clearCart().subscribe({
      next: () => {
        this.notificationService.show('Cart cleared.', 'info');
        this.cartStateService.refreshCart();
        this.loadCart();
      },
      error: err => {
        console.error('Failed to clear cart', err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to clear cart.',
          'error',
          5000
        );
      }
    });
  }

  getItemTypeLabel(item: CartItemResponse): string {
    switch (item.itemType) {
      case 'CUSTOM_MEAL':
        return 'Custom Meal';
      case 'BUNDLE':
        return 'Bundle';
      case 'SIMPLE_PRODUCT':
        return 'Ready Meal';
    }
  }

  getPromoCodeDiscountAmount(item: CartItemResponse): number {
    return item.promoDiscountAmount ?? 0;
  }

  openCheckoutDemoModal(): void {
    if (!this.meetsMinimumOrder) {
      return;
    }

    this.showCheckoutDemoModal = true;
  }

  closeCheckoutDemoModal(): void {
    this.showCheckoutDemoModal = false;
  }

  private syncControlsFromSelectedItem(): void {
    const item = this.selectedItem;

    if (!item) {
      this.controls = {
        planKey: 'ONE_TIME',
        promoCode: ''
      };
      return;
    }

    this.controls = {
      planKey: this.mapItemToPlanKey(item),
      promoCode: item.promoCode ?? ''
    };
  }

  private mapItemToPlanKey(item: CartItemResponse): PlanKey {
    if (item.purchaseMode !== 'SUBSCRIPTION') {
      return 'ONE_TIME';
    }

    switch (item.subscriptionDurationWeeks) {
      case 2:
        return 'TWO_WEEKS';
      case 3:
        return 'THREE_WEEKS';
      default:
        return 'WEEKLY';
    }
  }

  private toRebuildItem(
    item: CartItemResponse,
    override?: Partial<CartRebuildItem>
  ): CartRebuildItem {
    return {
      itemType: item.itemType,
      productId: item.productId,
      mealConfigurationId: item.mealConfigurationId,
      quantity: item.quantity,
      purchaseMode: item.purchaseMode,
      subscriptionDurationWeeks: item.subscriptionDurationWeeks,
      promoCode: item.promoCode,
      promoDiscountPercent: item.promoDiscountPercent,
      ...override
    };
  }

  private rebuildCart(items: CartRebuildItem[]): Observable<CartResponse | null> {
    return this.cartService.clearCart().pipe(
      switchMap(() => {
        if (!items.length) {
          return of(null);
        }

        let sequence$: Observable<CartResponse | null> = of(null);

        for (const item of items) {
          sequence$ = sequence$.pipe(
            concatMap(() => this.addRebuildItem(item))
          );
        }

        return sequence$;
      })
    );
  }

  private addRebuildItem(item: CartRebuildItem): Observable<CartResponse> {
    if (item.itemType === 'CUSTOM_MEAL' && item.mealConfigurationId) {
      return this.cartService.addCustomMeal({
        productId: item.productId,
        mealConfigurationId: item.mealConfigurationId,
        quantity: item.quantity,
        purchaseMode: item.purchaseMode,
        subscriptionDurationWeeks: item.subscriptionDurationWeeks,
        promoCode: item.promoCode,
        promoDiscountPercent: item.promoDiscountPercent
      });
    }

    return this.cartService.addSimpleProduct({
      productId: item.productId,
      quantity: item.quantity,
      purchaseMode: item.purchaseMode,
      subscriptionDurationWeeks: item.subscriptionDurationWeeks,
      promoCode: item.promoCode,
      promoDiscountPercent: item.promoDiscountPercent
    });
  }

  private resolveBasePromoDiscountPercent(item: CartItemResponse, promoCode: string | null): Observable<number> {
    if (!promoCode) {
      return of(0);
    }

    if (item.itemType !== 'CUSTOM_MEAL' || !item.mealConfigurationId) {
      return this.validatePromoCode(promoCode, item.productId, item.itemType, []);
    }

    return forkJoin({
      configuration: this.mealService.getMealConfigurationById(item.mealConfigurationId),
      ingredients: this.ingredientService.getIngredients()
    }).pipe(
      switchMap(({ configuration, ingredients }) => {
        const proteinTypeByIngredientId = new Map(
          ingredients
            .filter(ingredient => ingredient.proteinType)
            .map(ingredient => [ingredient.id, ingredient.proteinType!])
        );

        const proteinTypes = configuration.items
          .filter(configItem => configItem.category === 'PROTEIN')
          .map(configItem => proteinTypeByIngredientId.get(configItem.ingredientId))
          .filter((proteinType): proteinType is ProteinType => !!proteinType);

        return this.validatePromoCode(promoCode, item.productId, item.itemType, proteinTypes);
      })
    );
  }

  private validatePromoCode(
    code: string,
    productId: string,
    itemType: CartItemResponse['itemType'],
    ingredientProteinTypes: string[]
  ): Observable<number> {
    return this.promoService.validate({
      code,
      productType: itemType,
      productId,
      ingredientProteinTypes
    }).pipe(
      map(result => {
        if (!result.valid) {
          throw new Error(result.message);
        }

        return result.discountPercent;
      })
    );
  }

  private getSubscriptionDiscountLabel(weeks: 1 | 2 | 3): number {
    if (!this.selectedProduct) {
      if (this.selectedItem?.purchaseMode === 'SUBSCRIPTION' && this.selectedItem.subscriptionDurationWeeks === weeks) {
        return this.selectedItem.subscriptionDiscountPercent ?? 0;
      }

      return this.baseSubscriptionDiscountPercent;
    }

    switch (weeks) {
      case 2:
        return this.selectedProduct.subscriptionDiscountTwoWeeksPercent ?? this.selectedProduct.subscriptionDiscountPercent ?? 0;
      case 3:
        return this.selectedProduct.subscriptionDiscountThreeWeeksPercent ?? this.selectedProduct.subscriptionDiscountPercent ?? 0;
      default:
        return this.selectedProduct.subscriptionDiscountPercent ?? 0;
    }
  }
}
