import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  AddCustomMealToCartRequest, AddSimpleProductToCartRequest,
  CartResponse,
  UpdateCartItemQuantityRequest
} from '../models/cart.models';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/cart`;

  getMyCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(this.baseUrl);
  }

  addCustomMeal(payload: AddCustomMealToCartRequest): Observable<CartResponse> {
    return this.http.post<CartResponse>(`${this.baseUrl}/items/custom-meal`, payload);
  }

  addSimpleProduct(payload: AddSimpleProductToCartRequest): Observable<CartResponse> {
    return this.http.post<CartResponse>(`${this.baseUrl}/items/simple-product`, payload);
  }

  updateItemQuantity(itemIndex: number, payload: UpdateCartItemQuantityRequest): Observable<CartResponse> {
    return this.http.put<CartResponse>(`${this.baseUrl}/items/${itemIndex}`, payload);
  }

  clearCart(): Observable<void> {
    return this.http.delete<void>(this.baseUrl);
  }
}
