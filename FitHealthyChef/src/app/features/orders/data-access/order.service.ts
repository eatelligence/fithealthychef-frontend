import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {AdminUpdateOrderRequest, OrderResponse, PlaceOrderRequest} from '../models/order.models';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/orders`;

  placeOrder(payload: PlaceOrderRequest): Observable<OrderResponse> {
    return this.http.post<OrderResponse>(this.baseUrl, payload);
  }

  getMyOrders(): Observable<OrderResponse[]> {
    return this.http.get<OrderResponse[]>(`${this.baseUrl}/me`);
  }

  getAllOrders() {
    return this.http.get<OrderResponse[]>(`${environment.apiBaseUrl}/admin/orders`);
  }

  adminUpdateOrder(orderId: string, payload: AdminUpdateOrderRequest) {
    return this.http.put<OrderResponse>(`${environment.apiBaseUrl}/admin/orders/${orderId}`, payload);
  }
}
