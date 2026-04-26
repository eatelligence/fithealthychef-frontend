import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { Product } from '../../../shared/models/product.model';
import { AdminProductRequest } from '../../admin/models/admin-database.model';

@Injectable({
  providedIn: 'root'
})
export class AdminProductService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/admin/products`;

  getAll(): Observable<Product[]> {
    return this.http.get<Product[]>(this.baseUrl).pipe(
      map(products => products.map(product => this.normalizeProduct(product)))
    );
  }

  create(payload: AdminProductRequest): Observable<Product> {
    return this.http.post<Product>(this.baseUrl, payload).pipe(
      map(product => this.normalizeProduct(product))
    );
  }

  update(id: string, payload: AdminProductRequest): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/${id}`, payload).pipe(
      map(product => this.normalizeProduct(product))
    );
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  bulkCreate(payload: { items: AdminProductRequest[] }) {
    return this.http.post<Product[]>(`${this.baseUrl}/bulk`, payload).pipe(
      map(products => products.map(product => this.normalizeProduct(product)))
    );
  }

  private normalizeProduct(product: Product): Product {
    return {
      ...product,
      tags: product.tags ?? [],
      bundledProductIds: product.bundledProductIds ?? [],
      featuredOrder: product.featuredOrder ?? null,
      bundleMealCount: product.bundleMealCount ?? null,
      subscriptionDiscountPercent: product.subscriptionDiscountPercent ?? 0,
      subscriptionDiscountTwoWeeksPercent: product.subscriptionDiscountTwoWeeksPercent ?? product.subscriptionDiscountPercent ?? 0,
      subscriptionDiscountThreeWeeksPercent: product.subscriptionDiscountThreeWeeksPercent ?? product.subscriptionDiscountPercent ?? 0
    };
  }
}
