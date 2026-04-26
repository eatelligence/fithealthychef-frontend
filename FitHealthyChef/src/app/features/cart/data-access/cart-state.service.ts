import { Injectable, inject, signal } from '@angular/core';
import { CartService } from './cart.service';
import { CartResponse } from '../models/cart.models';

@Injectable({
  providedIn: 'root'
})
export class CartStateService {
  private readonly cartService = inject(CartService);

  readonly cart = signal<CartResponse | null>(null);
  readonly loading = signal(false);

  loadCart(): void {
    this.loading.set(true);

    this.cartService.getMyCart().subscribe({
      next: cart => {
        this.cart.set(cart);
        this.loading.set(false);
      },
      error: err => {
        console.error('Failed to load cart state', err);
        this.loading.set(false);
      }
    });
  }

  refreshCart(): void {
    this.loadCart();
  }

  clearLocalCart(): void {
    this.cart.set(null);
  }

  get itemCount(): number {
    return this.cart()?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;
  }
}
