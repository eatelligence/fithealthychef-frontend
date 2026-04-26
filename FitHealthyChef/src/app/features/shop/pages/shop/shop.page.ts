import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { SiteHeaderComponent } from '../../../../layout/components/site-header/site-header.component';
import { SystemNotificationComponent } from '../../../../shared/ui/system-notification/system-notification.component';
import { HomeFooterComponent } from '../../../home/components/home-footer/home-footer.component';
import { ProductService } from '../../../products/data-access/product.service';
import { Product } from '../../../../shared/models/product.model';
import { ShopProductCardComponent } from '../../components/shop-product-card/shop-product-card.component';
import { ProteinType } from '../../../../shared/models/ingredient.model';

type ShopFilter = 'ALL' | 'SIMPLE_PRODUCT' | 'CUSTOM_MEAL' | 'BUNDLE';
type MacroFilter = 'ALL' | 'HIGH_PROTEIN' | 'LOW_CALORIE' | 'LOW_CARB';
type SortOption = 'FEATURED' | 'PRICE_ASC' | 'PRICE_DESC' | 'PROTEIN_DESC' | 'CALORIES_ASC';
type ProteinFilter = 'ALL' | ProteinType;

@Component({
  selector: 'app-shop-page',
  standalone: true,
  imports: [
    IonContent,
    FormsModule,
    SiteHeaderComponent,
    SystemNotificationComponent,
    HomeFooterComponent,
    ShopProductCardComponent
  ],
  templateUrl: './shop.page.html',
  styleUrl: './shop.page.scss'
})
export class ShopPage implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly proteinFilters: ProteinFilter[] = ['ALL', 'CHICKEN', 'BEEF', 'FISH', 'VEGAN', 'LAMB', 'TURKEY', 'OTHER'];

  products: Product[] = [];
  loading = false;
  selectedFilter: ShopFilter = 'ALL';
  searchTerm = '';
  proteinFilter: ProteinFilter = 'ALL';
  macroFilter: MacroFilter = 'ALL';
  sortOption: SortOption = 'FEATURED';

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      const proteinType = params.get('proteinType')?.toUpperCase() as ProteinFilter | undefined;
      this.proteinFilter = this.proteinFilters.includes(proteinType ?? 'ALL') ? (proteinType ?? 'ALL') : 'ALL';
    });

    this.loadProducts();
  }

  setFilter(filter: ShopFilter): void {
    this.selectedFilter = filter;
  }

  get filteredProducts(): Product[] {
    const query = this.searchTerm.trim().toLowerCase();

    const filtered = this.products.filter(product => {
      const matchesType =
        this.selectedFilter === 'ALL' || product.type === this.selectedFilter;

      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);

      const matchesProtein = this.matchesProteinFilter(product);
      const matchesMacro = this.matchesMacroFilter(product);

      return matchesType && matchesSearch && matchesProtein && matchesMacro;
    });

    return this.sortProducts(filtered);
  }

  get totalProductsCount(): number {
    return this.products.length;
  }

  get customMealsCount(): number {
    return this.products.filter(product => product.type === 'CUSTOM_MEAL').length;
  }

  get singleMealsCount(): number {
    return this.products.filter(product => product.type === 'SIMPLE_PRODUCT').length;
  }

  get bundlesCount(): number {
    return this.products.filter(product => product.type === 'BUNDLE').length;
  }

  get hasActiveAdvancedFilters(): boolean {
    return (
      !!this.searchTerm.trim() ||
      this.proteinFilter !== 'ALL' ||
      this.macroFilter !== 'ALL' ||
      this.sortOption !== 'FEATURED'
    );
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedFilter = 'ALL';
    this.proteinFilter = 'ALL';
    this.macroFilter = 'ALL';
    this.sortOption = 'FEATURED';
    this.syncProteinFilterQueryParam();
  }

  onProteinFilterChange(): void {
    this.syncProteinFilterQueryParam();
  }

  private matchesProteinFilter(product: Product): boolean {
    if (this.proteinFilter === 'ALL') {
      return true;
    }

    if (product.type === 'CUSTOM_MEAL') {
      return false;
    }

    const token = this.proteinFilter;
    const searchableTexts = [
      this.toSearchableProductText(product),
      ...(product.bundledProductIds ?? [])
        .map(productId => this.products.find(candidate => candidate.id === productId && candidate.type === 'SIMPLE_PRODUCT'))
        .filter((candidate): candidate is Product => Boolean(candidate))
        .map(candidate => this.toSearchableProductText(candidate))
    ];

    return searchableTexts.some(text => text.includes(token));
  }

  private matchesMacroFilter(product: Product): boolean {
    switch (this.macroFilter) {
      case 'HIGH_PROTEIN':
        return (product.protein ?? 0) >= 30;
      case 'LOW_CALORIE':
        return (product.calories ?? Number.POSITIVE_INFINITY) <= 500;
      case 'LOW_CARB':
        return (product.carbs ?? Number.POSITIVE_INFINITY) <= 30;
      case 'ALL':
        return true;
    }
  }

  private sortProducts(products: Product[]): Product[] {
    const sorted = [...products];

    switch (this.sortOption) {
      case 'PRICE_ASC':
        return sorted.sort((a, b) => a.basePrice - b.basePrice);
      case 'PRICE_DESC':
        return sorted.sort((a, b) => b.basePrice - a.basePrice);
      case 'PROTEIN_DESC':
        return sorted.sort((a, b) => (b.protein ?? 0) - (a.protein ?? 0));
      case 'CALORIES_ASC':
        return sorted.sort((a, b) => (a.calories ?? Number.POSITIVE_INFINITY) - (b.calories ?? Number.POSITIVE_INFINITY));
      case 'FEATURED':
        return sorted.sort((a, b) =>
          Number(b.featured) - Number(a.featured)
          || (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) - (b.featuredOrder ?? Number.MAX_SAFE_INTEGER)
          || a.name.localeCompare(b.name)
        );
    }
  }

  private loadProducts(): void {
    this.loading = true;

    this.productService.getProducts().subscribe({
      next: products => {
        this.products = products;
        this.loading = false;
      },
      error: err => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  private toSearchableProductText(product: Product): string {
    return [
      product.name,
      product.description,
      ...(product.tags ?? [])
    ].join(' ').toUpperCase();
  }

  private syncProteinFilterQueryParam(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        proteinType: this.proteinFilter === 'ALL' ? null : this.proteinFilter
      },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }
}
