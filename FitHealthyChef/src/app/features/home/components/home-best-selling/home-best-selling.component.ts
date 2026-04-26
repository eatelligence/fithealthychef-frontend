import { Component, OnInit, inject } from '@angular/core';
import { IonButton, IonGrid, IonRow, IonCol } from '@ionic/angular/standalone';
import { ProductService } from '../../../products/data-access/product.service';
import { Product } from '../../../../shared/models/product.model';
import {DecimalPipe} from "@angular/common";
import {RouterLink} from "@angular/router";

@Component({
  selector: 'app-home-best-selling',
  standalone: true,
  imports: [IonGrid, IonRow, IonCol, DecimalPipe, RouterLink],
  templateUrl: './home-best-selling.component.html',
  styleUrl: './home-best-selling.component.scss'
})
export class HomeBestSellingComponent implements OnInit {
  private readonly productService = inject(ProductService);

  products: Product[] = [];
  loading = true;

  ngOnInit(): void {
    this.productService.getProducts().subscribe({
      next: products => {
        this.products = [...products]
          .filter(product => product.featured)
          .sort((a, b) =>
            (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) - (b.featuredOrder ?? Number.MAX_SAFE_INTEGER)
            || a.name.localeCompare(b.name)
          )
          .slice(0, 4);
        this.loading = false;
      },
      error: err => {
        console.error('Failed to load products', err);
        this.loading = false;
      }
    });
  }

  getProductLink(product: Product): string[] {
    return ['/product-detail', product.slug];
  }
}
