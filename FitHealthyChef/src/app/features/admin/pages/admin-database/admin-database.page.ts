import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent } from '@ionic/angular/standalone';
import { Router } from '@angular/router';

import { SiteHeaderComponent } from '../../../../layout/components/site-header/site-header.component';
import { SystemNotificationComponent } from '../../../../shared/ui/system-notification/system-notification.component';
import { HomeFooterComponent } from '../../../home/components/home-footer/home-footer.component';

import { AuthStateService } from '../../../auth/data-access/auth-state.service';
import { NotificationService } from '../../../../core/services/notification.service';

import { Product, ProductType } from '../../../../shared/models/product.model';
import {
  Ingredient,
  IngredientCategory,
  ProteinType
} from '../../../../shared/models/ingredient.model';

import { AdminProductService } from '../../../products/data-access/admin-product.service';
import { AdminIngredientService } from '../../../ingredients/data-access/admin-ingredient.service';

import {
  AdminIngredientRequest,
  AdminProductRequest
} from '../../models/admin-database.model';

import { PromoService } from '../../services/promo.service';
import { PromoCode, PromoCodeRequest } from '../../models/promo.models';
import {DecimalPipe} from "@angular/common";
import {DeliveryRuleService} from "../../services/delivery-rule.service";
import {DeliveryDayWindow, DeliveryZoneRule, DeliveryZoneRuleRequest} from "../../models/delivery-rule.models";

type AdminTab = 'products' | 'bundles' | 'ingredients' | 'promos' | 'deliveryRules';

@Component({
  selector: 'app-admin-database-page',
  standalone: true,
  imports: [
    IonContent,
    FormsModule,
    SiteHeaderComponent,
    SystemNotificationComponent,
    HomeFooterComponent,
    DecimalPipe
  ],
  templateUrl: './admin-database.page.html',
  styleUrl: './admin-database.page.scss'
})
export class AdminDatabasePage implements OnInit {
  @ViewChild(IonContent) private ionContent?: IonContent;

  private readonly authStateService = inject(AuthStateService);
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);
  private readonly adminProductService = inject(AdminProductService);
  private readonly adminIngredientService = inject(AdminIngredientService);
  private readonly promoService = inject(PromoService);
  private readonly deliveryRuleService = inject(DeliveryRuleService);

  activeTab: AdminTab = 'products';

  products: Product[] = [];
  ingredients: Ingredient[] = [];
  promos: PromoCode[] = [];

  loadingProducts = false;
  loadingIngredients = false;
  loadingPromos = false;

  editingProductId: string | null = null;
  editingIngredientId: string | null = null;
  editingPromoId: string | null = null;

  productForm: AdminProductRequest = this.getEmptyProductForm();
  ingredientForm: AdminIngredientRequest = this.getEmptyIngredientForm();
  promoForm: PromoCodeRequest = this.getEmptyPromoForm();

  readonly productTypes: ProductType[] = ['SIMPLE_PRODUCT', 'CUSTOM_MEAL', 'BUNDLE'];
  readonly standardProductTypes: ProductType[] = ['SIMPLE_PRODUCT', 'CUSTOM_MEAL'];
  readonly ingredientCategories: IngredientCategory[] = ['PROTEIN', 'SIDE', 'SAUCE', 'EXTRA'];
  readonly proteinTypes: ProteinType[] = ['CHICKEN', 'BEEF', 'FISH', 'VEGAN', 'LAMB', 'TURKEY', 'OTHER'];

  readonly promoProductTypeOptions: Array<ProductType | 'ALL'> = ['ALL', 'SIMPLE_PRODUCT', 'CUSTOM_MEAL', 'BUNDLE'];
  readonly deliveryTypeOptions = ['RESIDENTIAL', 'BUSINESS'];
  readonly dayOfWeekOptions = [
    'MONDAY',
    'TUESDAY',
    'WEDNESDAY',
    'THURSDAY',
    'FRIDAY',
    'SATURDAY',
    'SUNDAY'
  ];
  productBulkFile: File | null = null;
  ingredientBulkFile: File | null = null;
  productBulkStatus = '';
  ingredientBulkStatus = '';

  productSearch = '';
  ingredientSearch = '';
  promoSearch = '';
  deliveryRuleSearch = '';
  bundleProductSearch = '';

  deliveryRules: DeliveryZoneRule[] = [];
  loadingDeliveryRules = false;
  editingDeliveryRuleId: string | null = null;

  deliveryRuleForm: DeliveryZoneRuleRequest = this.getEmptyDeliveryRuleForm();

  ngOnInit(): void {
    const user = this.authStateService.currentUser();
    const roles = user?.roles ?? [];

    if (!roles.includes('MODERATOR') && !roles.includes('ADMIN')) {
      this.router.navigateByUrl('/account');
      return;
    }

    this.loadProducts();
    this.loadIngredients();
    this.loadPromos();
    this.loadDeliveryRules();
  }

  goBackToAccount(): void {
    this.router.navigateByUrl('/account');
  }

  setTab(tab: AdminTab): void {
    this.activeTab = tab;

    if (tab === 'bundles' && (!this.editingProductId || this.productForm.type !== 'BUNDLE')) {
      this.resetProductForm('BUNDLE');
    }

    if (tab === 'products' && (!this.editingProductId || this.productForm.type === 'BUNDLE')) {
      this.resetProductForm('SIMPLE_PRODUCT');
    }
  }

  get singleMeals(): Product[] {
    return this.products.filter(product => product.type === 'SIMPLE_PRODUCT');
  }

  get customMeals(): Product[] {
    return this.products.filter(product => product.type === 'CUSTOM_MEAL');
  }

  get bundles(): Product[] {
    return this.products.filter(product => product.type === 'BUNDLE');
  }

  get isEditingCustomMeal(): boolean {
    return this.editingProductId !== null && this.productForm.type === 'CUSTOM_MEAL';
  }

  get filteredSingleMeals(): Product[] {
    const query = this.productSearch.trim().toLowerCase();
    if (!query) {
      return this.singleMeals;
    }
    return this.singleMeals.filter(product =>
      product.name.toLowerCase().includes(query) ||
      product.slug.toLowerCase().includes(query)
    );
  }

  get filteredCustomMeals(): Product[] {
    const query = this.productSearch.trim().toLowerCase();
    if (!query) {
      return this.customMeals;
    }
    return this.customMeals.filter(product =>
      product.name.toLowerCase().includes(query) ||
      product.slug.toLowerCase().includes(query)
    );
  }

  get filteredBundles(): Product[] {
    const query = this.productSearch.trim().toLowerCase();
    if (!query) {
      return this.bundles;
    }
    return this.bundles.filter(product =>
      product.name.toLowerCase().includes(query) ||
      product.slug.toLowerCase().includes(query)
    );
  }

  get filteredBundleCandidates(): Product[] {
    const query = this.bundleProductSearch.trim().toLowerCase();
    if (!query) {
      return this.singleMeals;
    }

    return this.singleMeals.filter(product =>
      product.name.toLowerCase().includes(query) ||
      product.slug.toLowerCase().includes(query)
    );
  }

  get selectedBundleProducts(): Product[] {
    return (this.productForm.bundledProductIds ?? [])
      .map(productId => this.products.find(product => product.id === productId))
      .filter((product): product is Product => Boolean(product));
  }

  get missingBundleProductIds(): string[] {
    return (this.productForm.bundledProductIds ?? []).filter(productId =>
      !this.products.some(product => product.id === productId)
    );
  }

  get filteredIngredients(): Ingredient[] {
    const query = this.ingredientSearch.trim().toLowerCase();
    if (!query) {
      return this.ingredients;
    }
    return this.ingredients.filter(ingredient =>
      ingredient.name.toLowerCase().includes(query) ||
      ingredient.category.toLowerCase().includes(query) ||
      ingredient.slug.toLowerCase().includes(query)
    );
  }

  get filteredPromos(): PromoCode[] {
    const query = this.promoSearch.trim().toLowerCase();
    if (!query) {
      return this.promos;
    }
    return this.promos.filter(promo =>
      promo.code.toLowerCase().includes(query) ||
      String(promo.discountPercent).includes(query)
    );
  }

  get filteredDeliveryRules(): DeliveryZoneRule[] {
    const query = this.deliveryRuleSearch.trim().toLowerCase();
    if (!query) {
      return this.deliveryRules;
    }
    return this.deliveryRules.filter(rule =>
      rule.name.toLowerCase().includes(query) ||
      rule.postcodes.some(postcode => postcode.toLowerCase().includes(query))
    );
  }

  getLabel(value: string): string {
    return value.replace(/_/g, ' ');
  }

  formatDateTime(value: string | null): string {
    if (!value) {
      return '-';
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    return new Intl.DateTimeFormat('en-AU', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  loadProducts(): void {
    this.loadingProducts = true;

    this.adminProductService.getAll().subscribe({
      next: products => {
        this.products = products;
        this.loadingProducts = false;
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to load products.',
          'error',
          5000
        );
        this.loadingProducts = false;
      }
    });
  }

  loadIngredients(): void {
    this.loadingIngredients = true;

    this.adminIngredientService.getAll().subscribe({
      next: ingredients => {
        this.ingredients = ingredients;
        this.loadingIngredients = false;
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to load ingredients.',
          'error',
          5000
        );
        this.loadingIngredients = false;
      }
    });
  }

  loadPromos(): void {
    this.loadingPromos = true;

    this.promoService.getAll().subscribe({
      next: promos => {
        this.promos = promos;
        this.loadingPromos = false;
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to load promo codes.',
          'error',
          5000
        );
        this.loadingPromos = false;
      }
    });
  }

  saveProduct(): void {
    if (this.productForm.type === 'BUNDLE') {
      const invalidBundledProducts = (this.productForm.bundledProductIds ?? []).filter(productId =>
        !this.singleMeals.some(product => product.id === productId)
      );

      if (!(this.productForm.bundledProductIds ?? []).length) {
        this.notificationService.show(
          'Select at least one single meal for the bundle.',
          'warning',
          4000
        );
        return;
      }

      if (invalidBundledProducts.length) {
        this.notificationService.show(
          'Bundles can include only single meals.',
          'warning',
          4000
        );
        return;
      }
    }

    const payload: AdminProductRequest = {
      ...this.productForm,
      description: this.productForm.description?.trim() ?? '',
      featuredOrder: this.productForm.featured ? this.productForm.featuredOrder : null,
      tags: this.productForm.tags ?? [],
      bundledProductIds: this.productForm.type === 'BUNDLE'
        ? (this.productForm.bundledProductIds ?? [])
        : [],
      bundleMealCount: this.productForm.type === 'BUNDLE'
        ? (this.productForm.bundledProductIds ?? []).length
        : null,
      subscriptionDiscountPercent: this.productForm.subscriptionAvailable
        ? (this.productForm.subscriptionDiscountPercent ?? 0)
        : 0,
      subscriptionDiscountTwoWeeksPercent: this.productForm.subscriptionAvailable
        ? (this.productForm.subscriptionDiscountTwoWeeksPercent ?? this.productForm.subscriptionDiscountPercent ?? 0)
        : 0,
      subscriptionDiscountThreeWeeksPercent: this.productForm.subscriptionAvailable
        ? (this.productForm.subscriptionDiscountThreeWeeksPercent ?? this.productForm.subscriptionDiscountPercent ?? 0)
        : 0
    };

    if (this.editingProductId) {
      this.adminProductService.update(this.editingProductId, payload).subscribe({
        next: () => {
          this.notificationService.show('Product updated.', 'success');
          this.resetProductForm();
          this.loadProducts();
        },
        error: err => {
          console.error(err);
          this.notificationService.show(
            err?.error?.message ?? 'Failed to update product.',
            'error',
            5000
          );
        }
      });
      return;
    }

    this.adminProductService.create(payload).subscribe({
      next: () => {
        this.notificationService.show('Product created.', 'success');
        this.resetProductForm();
        this.loadProducts();
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to create product.',
          'error',
          5000
        );
      }
    });
  }

  editProduct(product: Product): void {
    this.activeTab = product.type === 'BUNDLE' ? 'bundles' : 'products';
    this.editingProductId = product.id;
    this.bundleProductSearch = '';
    this.productForm = {
      name: product.name,
      slug: product.slug,
      type: product.type,
      description: product.description ?? '',
      basePrice: product.basePrice,
      subscriptionAvailable: product.subscriptionAvailable,
      singlePurchaseAvailable: product.singlePurchaseAvailable,
      featured: product.featured,
      featuredOrder: product.featuredOrder,
      tags: product.tags ?? [],
      bundledProductIds: product.bundledProductIds ?? [],
      bundleMealCount: product.bundleMealCount,
      subscriptionDiscountPercent: product.subscriptionDiscountPercent ?? 0,
      subscriptionDiscountTwoWeeksPercent: product.subscriptionDiscountTwoWeeksPercent ?? product.subscriptionDiscountPercent ?? 0,
      subscriptionDiscountThreeWeeksPercent: product.subscriptionDiscountThreeWeeksPercent ?? product.subscriptionDiscountPercent ?? 0,
      calories: product.calories ?? 0,
      protein: product.protein ?? 0,
      carbs: product.carbs ?? 0,
      fats: product.fats ?? 0,
      active: product.active
    };

    if (product.type === 'CUSTOM_MEAL') {
      setTimeout(() => {
        void this.ionContent?.scrollToTop(350);
      }, 0);
    }
  }

  deleteProduct(id: string): void {
    this.adminProductService.delete(id).subscribe({
      next: () => {
        this.notificationService.show('Product removed.', 'info');
        this.loadProducts();
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to remove product.',
          'error',
          5000
        );
      }
    });
  }

  resetProductForm(type: ProductType = this.activeTab === 'bundles' ? 'BUNDLE' : 'SIMPLE_PRODUCT'): void {
    this.editingProductId = null;
    this.bundleProductSearch = '';
    this.productForm = this.getEmptyProductForm(type);
  }

  saveIngredient(): void {
    const payload: AdminIngredientRequest = {
      ...this.ingredientForm,
      description: this.ingredientForm.description?.trim() ?? '',
      proteinType:
        this.ingredientForm.category === 'PROTEIN'
          ? (this.ingredientForm.proteinType ?? 'OTHER')
          : null,
      gramsPerQty:
        this.ingredientForm.category === 'SAUCE'
          ? (this.ingredientForm.gramsPerQty ?? 1)
          : null,
      allergens: this.ingredientForm.allergens ?? [],
      tags: this.ingredientForm.tags ?? [],
      active: this.ingredientForm.active ?? true
    };

    if (this.editingIngredientId) {
      this.adminIngredientService.update(this.editingIngredientId, payload).subscribe({
        next: () => {
          this.notificationService.show('Ingredient updated.', 'success');
          this.resetIngredientForm();
          this.loadIngredients();
        },
        error: err => {
          console.error(err);
          this.notificationService.show(
            err?.error?.message ?? 'Failed to update ingredient.',
            'error',
            5000
          );
        }
      });
      return;
    }

    this.adminIngredientService.create(payload).subscribe({
      next: () => {
        this.notificationService.show('Ingredient created.', 'success');
        this.resetIngredientForm();
        this.loadIngredients();
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to create ingredient.',
          'error',
          5000
        );
      }
    });
  }

  editIngredient(ingredient: Ingredient): void {
    this.editingIngredientId = ingredient.id;
    this.ingredientForm = {
      name: ingredient.name,
      slug: ingredient.slug,
      category: ingredient.category,
      proteinType: ingredient.category === 'PROTEIN' ? (ingredient.proteinType ?? 'OTHER') : null,
      description: ingredient.description ?? '',
      caloriesPer100g: ingredient.caloriesPer100g,
      proteinPer100g: ingredient.proteinPer100g,
      carbsPer100g: ingredient.carbsPer100g,
      fatsPer100g: ingredient.fatsPer100g,
      pricePer100g: ingredient.pricePer100g,
      gramsPerQty: ingredient.category === 'SAUCE' ? (ingredient.gramsPerQty ?? 1) : null,
      allergens: ingredient.allergens ?? [],
      tags: ingredient.tags ?? [],
      active: ingredient.active ?? true
    };
  }

  deleteIngredient(id: string): void {
    this.adminIngredientService.delete(id).subscribe({
      next: () => {
        this.notificationService.show('Ingredient removed.', 'info');
        this.loadIngredients();
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to remove ingredient.',
          'error',
          5000
        );
      }
    });
  }

  resetIngredientForm(): void {
    this.editingIngredientId = null;
    this.ingredientForm = this.getEmptyIngredientForm();
  }

  onIngredientCategoryChange(category: IngredientCategory): void {
    this.ingredientForm = {
      ...this.ingredientForm,
      category,
      proteinType: category === 'PROTEIN' ? (this.ingredientForm.proteinType ?? 'OTHER') : null,
      gramsPerQty: category === 'SAUCE' ? (this.ingredientForm.gramsPerQty ?? 30) : null
    };
  }

  onAllergensChange(value: string): void {
    this.ingredientForm = {
      ...this.ingredientForm,
      allergens: value
        .split(',')
        .map(item => item.trim())
        .filter(Boolean)
    };
  }

  onIngredientTagsChange(value: string): void {
    this.ingredientForm = {
      ...this.ingredientForm,
      tags: value
        .split(',')
        .map(item => item.trim())
        .filter(Boolean)
    };
  }

  onProductTagsChange(value: string): void {
    this.productForm = {
      ...this.productForm,
      tags: value
        .split(',')
        .map(item => item.trim().toUpperCase())
        .filter(Boolean)
    };
  }

  onProductTypeChange(type: ProductType): void {
    this.productForm = {
      ...this.productForm,
      type,
      bundledProductIds: type === 'BUNDLE' ? this.productForm.bundledProductIds : [],
      bundleMealCount: type === 'BUNDLE' ? this.productForm.bundleMealCount : null
    };
  }

  isBundleProductSelected(productId: string): boolean {
    return this.productForm.bundledProductIds.includes(productId);
  }

  toggleBundleProduct(productId: string): void {
    this.productForm = {
      ...this.productForm,
      bundledProductIds: this.updateSelection(
        this.productForm.bundledProductIds,
        productId,
        !this.isBundleProductSelected(productId)
      )
    };
  }

  getBundleProductNames(product: Product): string[] {
    return (product.bundledProductIds ?? [])
      .map(productId => this.products.find(item => item.id === productId)?.name ?? productId);
  }

  savePromo(): void {
    const payload: PromoCodeRequest = {
      ...this.promoForm,
      code: this.promoForm.code.trim().toUpperCase(),
      applicableProductTypes: this.promoForm.applicableProductTypes ?? [],
      applicableProteinTypes: [],
      applicableProductIds: this.promoForm.applicableProductIds ?? []
    };

    if (this.editingPromoId) {
      this.promoService.update(this.editingPromoId, payload).subscribe({
        next: () => {
          this.notificationService.show('Promo updated.', 'success');
          this.resetPromoForm();
          this.loadPromos();
        },
        error: err => {
          console.error(err);
          this.notificationService.show(
            err?.error?.message ?? 'Failed to update promo.',
            'error',
            5000
          );
        }
      });
      return;
    }

    this.promoService.create(payload).subscribe({
      next: () => {
        this.notificationService.show('Promo created.', 'success');
        this.resetPromoForm();
        this.loadPromos();
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to create promo.',
          'error',
          5000
        );
      }
    });
  }

  editPromo(promo: PromoCode): void {
    this.editingPromoId = promo.id;
    this.promoForm = {
      code: promo.code,
      active: promo.active,
      discountPercent: promo.discountPercent,
      applicableProductTypes: promo.applicableProductTypes ?? [],
      applicableProteinTypes: [],
      applicableProductIds: promo.applicableProductIds ?? [],
      startsAt: promo.startsAt,
      endsAt: promo.endsAt
    };
  }

  deletePromo(id: string): void {
    this.promoService.delete(id).subscribe({
      next: () => {
        this.notificationService.show('Promo removed.', 'info');
        this.loadPromos();
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to remove promo.',
          'error',
          5000
        );
      }
    });
  }

  resetPromoForm(): void {
    this.editingPromoId = null;
    this.promoForm = this.getEmptyPromoForm();
  }

  isPromoProductTypeSelected(value: ProductType | 'ALL'): boolean {
    return this.promoForm.applicableProductTypes.includes(value);
  }

  onPromoProductTypeToggle(value: ProductType | 'ALL', checked: boolean): void {
    let next = this.updateSelection(this.promoForm.applicableProductTypes, value, checked);

    if (value === 'ALL' && checked) {
      next = ['ALL'];
    }

    if (value !== 'ALL' && checked) {
      next = next.filter(item => item !== 'ALL');
    }

    this.promoForm = {
      ...this.promoForm,
      applicableProductTypes: next.length ? next : ['ALL']
    };
  }

  isPromoProductSelected(productId: string): boolean {
    return this.promoForm.applicableProductIds.includes(productId);
  }

  onPromoProductToggle(productId: string, checked: boolean): void {
    this.promoForm = {
      ...this.promoForm,
      applicableProductIds: this.updateSelection(
        this.promoForm.applicableProductIds,
        productId,
        checked
      )
    };
  }

  private getEmptyProductForm(type: ProductType = 'SIMPLE_PRODUCT'): AdminProductRequest {
    return {
      name: '',
      slug: '',
      type,
      description: '',
      basePrice: 0,
      subscriptionAvailable: false,
      singlePurchaseAvailable: true,
      featured: false,
      featuredOrder: null,
      tags: [],
      bundledProductIds: [],
      bundleMealCount: null,
      subscriptionDiscountPercent: 0,
      subscriptionDiscountTwoWeeksPercent: 0,
      subscriptionDiscountThreeWeeksPercent: 0,
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      active: true
    };
  }

  private getEmptyIngredientForm(): AdminIngredientRequest {
    return {
      name: '',
      slug: '',
      category: 'PROTEIN',
      proteinType: 'CHICKEN',
      description: '',
      caloriesPer100g: 0,
      proteinPer100g: 0,
      carbsPer100g: 0,
      fatsPer100g: 0,
      pricePer100g: 0,
      gramsPerQty: null,
      allergens: [],
      tags: [],
      active: true
    };
  }

  private getEmptyPromoForm(): PromoCodeRequest {
    return {
      code: '',
      active: true,
      discountPercent: 0,
      applicableProductTypes: ['ALL'],
      applicableProteinTypes: [],
      applicableProductIds: [],
      startsAt: null,
      endsAt: null
    };
  }

  onProductBulkFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.productBulkFile = input.files?.[0] ?? null;
    this.productBulkStatus = this.productBulkFile ? `Selected: ${this.productBulkFile.name}` : '';
  }

  onIngredientBulkFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.ingredientBulkFile = input.files?.[0] ?? null;
    this.ingredientBulkStatus = this.ingredientBulkFile ? `Selected: ${this.ingredientBulkFile.name}` : '';
  }

  importProductJson(): void {
    if (!this.productBulkFile) {
      this.notificationService.show('Please select a product JSON file first.', 'warning', 4000);
      this.productBulkStatus = 'No file selected.';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const items = Array.isArray(parsed) ? parsed : parsed.items;

        if (!Array.isArray(items) || !items.length) {
          this.notificationService.show('Invalid product JSON file.', 'error', 5000);
          this.productBulkStatus = 'Invalid JSON structure. Expected an array or { items: [] }.';
          return;
        }

        this.adminProductService.bulkCreate({ items }).subscribe({
          next: () => {
            this.notificationService.show('Products imported successfully.', 'success');
            this.productBulkStatus = `Imported ${items.length} product(s) successfully.`;
            this.productBulkFile = null;
            this.loadProducts();
          },
          error: err => {
            console.error(err);
            this.productBulkStatus = err?.error?.message ?? 'Failed to import products.';
            this.notificationService.show(
              err?.error?.message ?? 'Failed to import products.',
              'error',
              5000
            );
          }
        });
      } catch (err) {
        console.error(err);
        this.productBulkStatus = 'Invalid JSON format.';
        this.notificationService.show('Invalid JSON format.', 'error', 5000);
      }
    };

    reader.readAsText(this.productBulkFile);
  }

  importIngredientJson(): void {
    if (!this.ingredientBulkFile) {
      this.notificationService.show('Please select an ingredient JSON file first.', 'warning', 4000);
      this.ingredientBulkStatus = 'No file selected.';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const items = Array.isArray(parsed) ? parsed : parsed.items;

        if (!Array.isArray(items) || !items.length) {
          this.notificationService.show('Invalid ingredient JSON file.', 'error', 5000);
          this.ingredientBulkStatus = 'Invalid JSON structure. Expected an array or { items: [] }.';
          return;
        }

        this.adminIngredientService.bulkCreate({ items }).subscribe({
          next: () => {
            this.notificationService.show('Ingredients imported successfully.', 'success');
            this.ingredientBulkStatus = `Imported ${items.length} ingredient(s) successfully.`;
            this.ingredientBulkFile = null;
            this.loadIngredients();
          },
          error: err => {
            console.error(err);
            this.ingredientBulkStatus = err?.error?.message ?? 'Failed to import ingredients.';
            this.notificationService.show(
              err?.error?.message ?? 'Failed to import ingredients.',
              'error',
              5000
            );
          }
        });
      } catch (err) {
        console.error(err);
        this.ingredientBulkStatus = 'Invalid JSON format.';
        this.notificationService.show('Invalid JSON format.', 'error', 5000);
      }
    };

    reader.readAsText(this.ingredientBulkFile);
  }

  loadDeliveryRules(): void {
    this.loadingDeliveryRules = true;

    this.deliveryRuleService.getAll().subscribe({
      next: rules => {
        this.deliveryRules = rules;
        this.loadingDeliveryRules = false;
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to load delivery rules.',
          'error',
          5000
        );
        this.loadingDeliveryRules = false;
      }
    });
  }

  saveDeliveryRule(): void {
    const enabledDeliveryDays = (this.deliveryRuleForm.deliveryDays ?? []).filter(day => day.enabled);

    if (!enabledDeliveryDays.length) {
      this.notificationService.show('Select at least one enabled delivery day.', 'warning', 3000);
      return;
    }

    const payload: DeliveryZoneRuleRequest = {
      ...this.deliveryRuleForm,
      postcodes: this.deliveryRuleForm.postcodes ?? [],
      deliveryTypes: this.deliveryRuleForm.deliveryTypes ?? [],
      deliveryDays: this.deliveryRuleForm.deliveryDays ?? [],
      notes: this.deliveryRuleForm.notes?.trim() ?? ''
    };

    if (this.editingDeliveryRuleId) {
      this.deliveryRuleService.update(this.editingDeliveryRuleId, payload).subscribe({
        next: () => {
          this.notificationService.show('Delivery rule updated.', 'success');
          this.resetDeliveryRuleForm();
          this.loadDeliveryRules();
        },
        error: err => {
          console.error(err);
          this.notificationService.show(
            err?.error?.message ?? 'Failed to update delivery rule.',
            'error',
            5000
          );
        }
      });
      return;
    }

    this.deliveryRuleService.create(payload).subscribe({
      next: () => {
        this.notificationService.show('Delivery rule created.', 'success');
        this.resetDeliveryRuleForm();
        this.loadDeliveryRules();
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to create delivery rule.',
          'error',
          5000
        );
      }
    });
  }

  editDeliveryRule(rule: DeliveryZoneRule): void {
    this.editingDeliveryRuleId = rule.id;
    this.deliveryRuleForm = {
      name: rule.name,
      active: rule.active,
      postcodes: rule.postcodes ?? [],
      deliveryTypes: rule.deliveryTypes ?? [],
      deliveryDays: this.getDeliveryDayWindows(rule.deliveryDays),
      deliveryAvailable: rule.deliveryAvailable,
      deliveryFee: rule.deliveryFee ?? 0,
      minimumOrderAmount: rule.minimumOrderAmount ?? 0,
      maxMealsPerBox: rule.maxMealsPerBox ?? 6,
      includedBoxes: rule.includedBoxes ?? 1,
      extraBoxSurcharge: rule.extraBoxSurcharge ?? 0,
      bulkOrderAllowed: rule.bulkOrderAllowed,
      bulkThreshold: rule.bulkThreshold ?? null,
      priority: rule.priority ?? 0,
      notes: rule.notes ?? ''
    };
  }

  deleteDeliveryRule(id: string): void {
    this.deliveryRuleService.delete(id).subscribe({
      next: () => {
        this.notificationService.show('Delivery rule removed.', 'info');
        this.loadDeliveryRules();
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to remove delivery rule.',
          'error',
          5000
        );
      }
    });
  }

  resetDeliveryRuleForm(): void {
    this.editingDeliveryRuleId = null;
    this.deliveryRuleForm = this.getEmptyDeliveryRuleForm();
  }

  onDeliveryRulePostcodesChange(value: string): void {
    this.deliveryRuleForm = {
      ...this.deliveryRuleForm,
      postcodes: value
        .split(',')
        .map(item => item.trim())
        .filter(Boolean)
    };
  }

  isDeliveryRuleTypeSelected(value: string): boolean {
    return this.deliveryRuleForm.deliveryTypes.includes(value);
  }

  onDeliveryRuleTypeToggle(value: string, checked: boolean): void {
    const next = this.updateSelection(this.deliveryRuleForm.deliveryTypes, value, checked);

    if (!next.length) {
      this.notificationService.show('Select at least one delivery type.', 'warning', 3000);
      return;
    }

    this.deliveryRuleForm = {
      ...this.deliveryRuleForm,
      deliveryTypes: next
    };
  }

  isDeliveryRuleDaySelected(value: string): boolean {
    return this.deliveryRuleForm.deliveryDays.some(day => day.dayOfWeek === value && day.enabled);
  }

  onDeliveryRuleDayToggle(value: string, checked: boolean): void {
    this.deliveryRuleForm = {
      ...this.deliveryRuleForm,
      deliveryDays: this.deliveryRuleForm.deliveryDays.map(day =>
        day.dayOfWeek === value ? { ...day, enabled: checked } : day
      )
    };
  }

  private getEmptyDeliveryRuleForm(): DeliveryZoneRuleRequest {
    return {
      name: '',
      active: true,
      postcodes: [],
      deliveryTypes: ['RESIDENTIAL'],
      deliveryDays: this.getDeliveryDayWindows(),
      deliveryAvailable: true,
      deliveryFee: 0,
      minimumOrderAmount: 0,
      maxMealsPerBox: 6,
      includedBoxes: 1,
      extraBoxSurcharge: 0,
      bulkOrderAllowed: true,
      bulkThreshold: null,
      priority: 0,
      notes: ''
    };
  }

  getDeliveryDay(value: string): DeliveryDayWindow {
    return this.deliveryRuleForm.deliveryDays.find(day => day.dayOfWeek === value)
      ?? { dayOfWeek: value, enabled: false, cutoffTime: '' };
  }

  onDeliveryRuleCutoffChange(value: string, cutoffTime: string): void {
    this.deliveryRuleForm = {
      ...this.deliveryRuleForm,
      deliveryDays: this.deliveryRuleForm.deliveryDays.map(day =>
        day.dayOfWeek === value ? { ...day, cutoffTime } : day
      )
    };
  }

  getDeliveryDaySummary(rule: DeliveryZoneRule): string {
    return (rule.deliveryDays ?? [])
      .filter(day => day.enabled)
      .map(day => `${this.getLabel(day.dayOfWeek)}${day.cutoffTime ? ` (${day.cutoffTime})` : ''}`)
      .join(', ');
  }

  private getDeliveryDayWindows(existing: DeliveryDayWindow[] = []): DeliveryDayWindow[] {
    return this.dayOfWeekOptions.map(dayOfWeek => {
      const matched = existing.find(day => day.dayOfWeek === dayOfWeek);
      return {
        dayOfWeek,
        enabled: matched?.enabled ?? false,
        cutoffTime: matched?.cutoffTime ?? ''
      };
    });
  }

  private updateSelection<T>(values: T[], value: T, checked: boolean): T[] {
    if (checked) {
      return values.includes(value) ? values : [...values, value];
    }

    return values.filter(item => item !== value);
  }
}
