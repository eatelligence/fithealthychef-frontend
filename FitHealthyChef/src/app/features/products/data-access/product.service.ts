import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { Product } from '../../../shared/models/product.model';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/products/public`;

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.baseUrl).pipe(
      map(products => products.map(product => this.normalizeProduct(product)))
    );
  }

  getProductBySlug(slug: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${slug}`).pipe(
      map(product => this.normalizeProduct(product))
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
