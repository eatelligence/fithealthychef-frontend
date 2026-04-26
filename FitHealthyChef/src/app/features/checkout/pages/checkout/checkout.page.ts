import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

import { SiteHeaderComponent } from '../../../../layout/components/site-header/site-header.component';
import { SystemNotificationComponent } from '../../../../shared/ui/system-notification/system-notification.component';
import { HomeFooterComponent } from '../../../home/components/home-footer/home-footer.component';

import { CartService } from '../../../cart/data-access/cart.service';
import { CartResponse } from '../../../cart/models/cart.models';
import { NotificationService } from '../../../../core/services/notification.service';
import { AuthStateService } from '../../../auth/data-access/auth-state.service';
import { DeliveryAddress } from '../../../../shared/models/delivery-address.model';
import { DeliveryRuleService } from '../../../admin/services/delivery-rule.service';
import { CheckDeliveryResponse } from '../../../admin/models/delivery-rule.models';
import { OrderService } from '../../../orders/data-access/order.service';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    SiteHeaderComponent,
    SystemNotificationComponent,
    HomeFooterComponent
  ],
  templateUrl: './checkout.page.html',
  styleUrl: './checkout.page.scss'
})
export class CheckoutPage implements OnInit {
  private readonly cartService = inject(CartService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly authStateService = inject(AuthStateService);
  private readonly deliveryRuleService = inject(DeliveryRuleService);
  private readonly orderService = inject(OrderService);

  loading = true;
  cart: CartResponse | null = null;
  saveAddressToProfile = false;
  savingAddress = false;

  firstName = '';
  lastName = '';
  email = '';
  phone = '';

  deliveryAddress: DeliveryAddress = {
    addressLine1: '',
    addressLine2: '',
    suburb: '',
    state: '',
    postcode: '',
    deliveryType: 'RESIDENTIAL',
    deliveryNotes: ''
  };

  deliveryDate = '';
  deliveryCheckResult: CheckDeliveryResponse | null = null;
  checkingDelivery = false;
  placingOrder = false;

  ngOnInit(): void {
    this.loadCart();
    this.prefillFromUser();
    if (!this.deliveryDate) {
      this.deliveryDate = new Date().toISOString().split('T')[0];
    }
  }

  get meetsMinimumOrder(): boolean {
    return (this.cart?.totalItems ?? 0) >= 6;
  }

  get remainingItemsToMinimum(): number {
    return Math.max(6 - (this.cart?.totalItems ?? 0), 0);
  }

  get finalTotal(): number {
    if (!this.cart) {
      return 0;
    }

    const deliveryFee = this.deliveryCheckResult?.available ? (this.deliveryCheckResult.deliveryFee ?? 0) : 0;
    return this.cart.totalAmount + deliveryFee;
  }

  get totalMeals(): number {
    return this.cart?.items.reduce((sum, item) => sum + (item.mealCount > 0 ? item.mealCount : item.quantity), 0) ?? 0;
  }

  get isDeliveryFormValid(): boolean {
    return (
      this.firstName.trim().length > 0 &&
      this.lastName.trim().length > 0 &&
      this.email.trim().length > 0 &&
      this.phone.trim().length > 0 &&
      this.deliveryAddress.addressLine1.trim().length > 0 &&
      this.deliveryAddress.suburb.trim().length > 0 &&
      this.deliveryAddress.state.trim().length > 0 &&
      this.deliveryAddress.postcode.trim().length > 0
    );
  }

  loadCart(): void {
    this.loading = true;

    this.cartService.getMyCart().subscribe({
      next: cart => {
        this.cart = cart;
        this.loading = false;

        if (!cart.items.length) {
          this.notificationService.show('Your cart is empty.', 'warning', 4000);
          this.router.navigateByUrl('/cart');
        }
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to load checkout.',
          'error',
          5000
        );
        this.loading = false;
      }
    });
  }

  placeOrder(): void {
    if (!this.cart || !this.cart.items.length) {
      this.notificationService.show('Your cart is empty.', 'warning', 4000);
      return;
    }

    if (!this.meetsMinimumOrder) {
      this.notificationService.show(
        `Minimum order not reached. Add ${this.remainingItemsToMinimum} more item(s).`,
        'warning',
        5000
      );
      return;
    }

    if (!this.isDeliveryFormValid) {
      this.notificationService.show(
        'Please complete all required delivery details.',
        'warning',
        5000
      );
      return;
    }

    if (!this.deliveryCheckResult?.available) {
      this.notificationService.show(
        this.deliveryCheckResult?.message ?? 'Delivery is not available for the selected address/date.',
        'warning',
        5000
      );
      return;
    }

    this.placingOrder = true;

    this.orderService.placeOrder({
      firstName: this.firstName.trim(),
      lastName: this.lastName.trim(),
      email: this.email.trim(),
      phone: this.phone.trim(),
      deliveryAddress: this.deliveryAddress,
      deliveryDate: this.deliveryDate
    }).subscribe({
      next: () => {
        this.placingOrder = false;
        if (this.saveAddressToProfile) {
          this.saveDeliveryAddressToProfile();
        }
        this.notificationService.show('Order placed successfully.', 'success', 5000);
        this.router.navigateByUrl('/account');
      },
      error: err => {
        console.error(err);
        this.placingOrder = false;
        this.notificationService.show(
          err?.error?.message ?? 'Failed to place order.',
          'error',
          5000
        );
      }
    });
  }

  checkDeliveryAvailability(): void {
    if (
      !this.deliveryAddress.postcode?.trim() ||
      !this.deliveryAddress.deliveryType?.trim() ||
      !this.deliveryDate
    ) {
      this.deliveryCheckResult = null;
      return;
    }

    this.checkingDelivery = true;

    this.deliveryRuleService.check({
      postcode: this.deliveryAddress.postcode.trim(),
      deliveryType: this.deliveryAddress.deliveryType,
      deliveryDate: this.deliveryDate,
      totalMeals: this.totalMeals
    }).subscribe({
      next: result => {
        this.deliveryCheckResult = result;
        this.checkingDelivery = false;
      },
      error: err => {
        console.error(err);
        this.deliveryCheckResult = {
          available: false,
          deliveryFee: 0,
          minimumOrderAmount: 0,
          ruleName: null,
          cutoffTime: null,
          boxCount: 0,
          extraBoxes: 0,
          extraBoxSurcharge: 0,
          deliverySurcharge: 0,
          message: err?.error?.message ?? 'Failed to check delivery availability',
          code: err?.error?.code ?? null
        };
        this.checkingDelivery = false;
      }
    });
  }

  getItemTypeLabel(itemType: string): string {
    if (itemType === 'CUSTOM_MEAL') {
      return 'Meal Plan';
    }

    if (itemType === 'BUNDLE') {
      return 'Bundle';
    }

    return 'Ready Meal';
  }

  private prefillFromUser(): void {
    const user = this.authStateService.currentUser();

    if (!user) {
      return;
    }

    this.firstName = user.firstName ?? '';
    this.lastName = user.lastName ?? '';
    this.email = user.email ?? '';
    this.phone = user.phone ?? '';

    this.deliveryAddress = user.deliveryAddress ?? {
      addressLine1: '',
      addressLine2: '',
      suburb: '',
      state: '',
      postcode: '',
      deliveryType: 'RESIDENTIAL',
      deliveryNotes: ''
    };
  }

  private saveDeliveryAddressToProfile(): void {
    const user = this.authStateService.currentUser();

    if (!user) {
      return;
    }

    this.savingAddress = true;

    this.authStateService.updateMe(
      {
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone ?? '',
        deliveryAddress: this.deliveryAddress
      },
      () => {
        this.savingAddress = false;
      },
      () => {
        this.savingAddress = false;
      }
    );
  }
}
