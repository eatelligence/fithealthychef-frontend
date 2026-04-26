import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

import { SiteHeaderComponent } from '../../../../layout/components/site-header/site-header.component';
import { SystemNotificationComponent } from '../../../../shared/ui/system-notification/system-notification.component';
import { HomeFooterComponent } from '../../../home/components/home-footer/home-footer.component';

import { Product } from '../../../../shared/models/product.model';
import { ProductService } from '../../../products/data-access/product.service';
import { CartService } from '../../../cart/data-access/cart.service';
import { CartStateService } from '../../../cart/data-access/cart-state.service';
import { AuthStateService } from '../../../auth/data-access/auth-state.service';
import { NotificationService } from '../../../../core/services/notification.service';

type MealPlanStep = 1 | 2 | 3 | 4;
type MealGoal = 'BALANCED' | 'LEAN' | 'PERFORMANCE' | 'MUSCLE_GAIN';
type MealPreference = 'ALL' | 'HIGH_PROTEIN' | 'LOW_CARB' | 'VEGAN';
type GuidedTag = 'SPORTS' | 'POST_WORKOUT' | 'ENDURANCE' | 'HIGH_PROTEIN' | 'LOW_CARB' | 'VEGAN';
type SubscriptionFrequency = 1 | 2 | 3;

interface ChoiceOption<T extends string | number> {
  value: T;
  label: string;
  description: string;
}

@Component({
  selector: 'app-meal-plan-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    SiteHeaderComponent,
    SystemNotificationComponent,
    HomeFooterComponent
  ],
  templateUrl: './meal-plan.page.html',
  styleUrl: './meal-plan.page.scss'
})
export class MealPlanPage implements OnInit {
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly cartStateService = inject(CartStateService);
  private readonly authStateService = inject(AuthStateService);
  private readonly notificationService = inject(NotificationService);

  readonly goalOptions: ChoiceOption<MealGoal>[] = [
    { value: 'BALANCED', label: 'Balanced Routine', description: 'Flexible bundle recommendations for everyday nutrition.' },
    { value: 'LEAN', label: 'Lean / Fat Loss', description: 'Bias toward lighter bundles and lower-carb meal mixes.' },
    { value: 'PERFORMANCE', label: 'Sports Performance', description: 'Sports-oriented bundle filtering inside the same funnel.' },
    { value: 'MUSCLE_GAIN', label: 'Muscle Gain', description: 'Higher-protein bundle recommendations for growth and recovery.' }
  ];

  readonly preferenceOptions: ChoiceOption<MealPreference>[] = [
    { value: 'ALL', label: 'No Restriction', description: 'Keep the broadest bundle pool.' },
    { value: 'HIGH_PROTEIN', label: 'High Protein', description: 'Prioritises bundles built around stronger protein density.' },
    { value: 'LOW_CARB', label: 'Low Carb', description: 'Biases toward lower-carb bundle mixes.' },
    { value: 'VEGAN', label: 'Vegan', description: 'Restricts recommendations to vegan-friendly bundles.' }
  ];

  readonly guidedTags: ChoiceOption<GuidedTag>[] = [
    { value: 'SPORTS', label: 'Sports', description: 'General training-friendly bundles.' },
    { value: 'POST_WORKOUT', label: 'Post Workout', description: 'Recovery-focused bundle composition.' },
    { value: 'ENDURANCE', label: 'Endurance', description: 'Bundles suited to longer training blocks.' },
    { value: 'HIGH_PROTEIN', label: 'High Protein', description: 'Extra protein emphasis.' },
    { value: 'LOW_CARB', label: 'Low Carb', description: 'Lower-carb bias inside the funnel.' },
    { value: 'VEGAN', label: 'Vegan', description: 'Only vegan-compatible bundles.' }
  ];

  step: MealPlanStep = 1;
  loading = true;
  error = '';

  products: Product[] = [];
  selectedGoal: MealGoal = 'BALANCED';
  selectedPreference: MealPreference = 'ALL';
  selectedTags: GuidedTag[] = [];
  selectedBundle: Product | null = null;
  selectedFrequencyWeeks: SubscriptionFrequency = 1;
  quantity = 1;
  submitting = false;

  ngOnInit(): void {
    this.loadProducts();
  }

  get recommendedBundles(): Product[] {
    return this.sortProducts(
      this.products.filter(product =>
        product.active &&
        product.type === 'BUNDLE' &&
        this.matchesGoal(product) &&
        this.matchesPreference(product) &&
        this.matchesTags(product)
      )
    );
  }

  get selectedBundleMeals(): Product[] {
    if (!this.selectedBundle?.bundledProductIds.length) {
      return [];
    }

    return this.selectedBundle.bundledProductIds
      .map(productId => this.products.find(product => product.id === productId && product.type === 'SIMPLE_PRODUCT'))
      .filter((product): product is Product => Boolean(product));
  }

  get selectedBundleTags(): string[] {
    return this.getBundleTags(this.selectedBundle);
  }

  get selectedSubtotal(): number {
    return (this.selectedBundle?.basePrice ?? 0) * this.quantity;
  }

  get selectedPurchaseMode(): 'SINGLE' | 'SUBSCRIPTION' {
    return this.selectedBundle?.subscriptionAvailable ? 'SUBSCRIPTION' : 'SINGLE';
  }

  get selectedSubscriptionDiscountPercent(): number {
    if (!this.selectedBundle || this.selectedPurchaseMode !== 'SUBSCRIPTION') {
      return 0;
    }

    switch (this.selectedFrequencyWeeks) {
      case 2:
        return this.selectedBundle.subscriptionDiscountTwoWeeksPercent ?? this.selectedBundle.subscriptionDiscountPercent ?? 0;
      case 3:
        return this.selectedBundle.subscriptionDiscountThreeWeeksPercent ?? this.selectedBundle.subscriptionDiscountPercent ?? 0;
      default:
        return this.selectedBundle.subscriptionDiscountPercent ?? 0;
    }
  }

  get estimatedSubscriptionDiscountAmount(): number {
    return this.roundCurrency(this.selectedSubtotal * this.selectedSubscriptionDiscountPercent / 100);
  }

  get estimatedTotalAfterSubscription(): number {
    return this.roundCurrency(this.selectedSubtotal - this.estimatedSubscriptionDiscountAmount);
  }

  get frequencyOptions(): ChoiceOption<SubscriptionFrequency>[] {
    if (!this.selectedBundle?.subscriptionAvailable) {
      return [];
    }

    return [
      {
        value: 1,
        label: 'Weekly',
        description: `Save ${this.selectedBundle.subscriptionDiscountPercent ?? 0}%`
      },
      {
        value: 2,
        label: '2 Weeks',
        description: `Save ${this.selectedBundle.subscriptionDiscountTwoWeeksPercent ?? this.selectedBundle.subscriptionDiscountPercent ?? 0}%`
      },
      {
        value: 3,
        label: '3 Weeks',
        description: `Save ${this.selectedBundle.subscriptionDiscountThreeWeeksPercent ?? this.selectedBundle.subscriptionDiscountPercent ?? 0}%`
      }
    ];
  }

  get selectedFrequencyLabel(): string {
    return this.frequencyOptions.find(option => option.value === this.selectedFrequencyWeeks)?.label ?? 'Weekly';
  }

  setGoal(goal: MealGoal): void {
    this.selectedGoal = goal;

    if (goal === 'PERFORMANCE' && !this.selectedTags.includes('SPORTS')) {
      this.selectedTags = [...this.selectedTags, 'SPORTS'];
    }
  }

  setPreference(preference: MealPreference): void {
    this.selectedPreference = preference;
  }

  toggleTag(tag: GuidedTag): void {
    this.selectedTags = this.selectedTags.includes(tag)
      ? this.selectedTags.filter(item => item !== tag)
      : [...this.selectedTags, tag];
  }

  setFrequency(weeks: SubscriptionFrequency): void {
    this.selectedFrequencyWeeks = weeks;
  }

  continueToRecommendations(): void {
    this.autoSelectRecommendation();
    this.step = 3;
  }

  selectRecommendation(product: Product): void {
    this.selectedBundle = product;
    this.quantity = 1;
    this.selectedFrequencyWeeks = 1;
  }

  continueToFinalStep(): void {
    if (!this.selectedBundle) {
      this.notificationService.show('Select a recommended bundle first.', 'warning', 4000);
      return;
    }

    this.step = 4;
  }

  goToStep(step: MealPlanStep): void {
    if (step === 4 && !this.selectedBundle) {
      return;
    }

    this.step = step;
  }

  increaseQuantity(): void {
    this.quantity += 1;
  }

  decreaseQuantity(): void {
    if (this.quantity > 1) {
      this.quantity -= 1;
    }
  }

  addSelectedToCart(): void {
    if (!this.selectedBundle || this.submitting) {
      return;
    }

    if (!this.authStateService.isAuthenticated()) {
      this.notificationService.show('Please log in to continue.', 'info', 5000);
      this.router.navigateByUrl('/login');
      return;
    }

    this.submitting = true;

    this.cartService.addSimpleProduct({
      productId: this.selectedBundle.id,
      quantity: this.quantity,
      purchaseMode: this.selectedPurchaseMode,
      subscriptionDurationWeeks: this.selectedPurchaseMode === 'SUBSCRIPTION' ? this.selectedFrequencyWeeks : null,
      promoCode: null,
      promoDiscountPercent: 0
    }).subscribe({
      next: () => {
        this.cartStateService.refreshCart();
        this.notificationService.show('Bundle added to cart.', 'success');
        this.submitting = false;
        this.router.navigateByUrl('/cart');
      },
      error: err => {
        console.error(err);
        this.notificationService.show(
          err?.error?.message ?? 'Failed to add bundle to cart.',
          'error',
          5000
        );
        this.submitting = false;
      }
    });
  }

  private loadProducts(): void {
    this.loading = true;

    this.productService.getProducts().subscribe({
      next: products => {
        this.products = products.filter(product => product.active);
        this.error = '';
        this.loading = false;
        this.autoSelectRecommendation();
      },
      error: err => {
        console.error(err);
        this.error = err?.error?.message ?? 'Failed to load meal plan options.';
        this.loading = false;
      }
    });
  }

  private autoSelectRecommendation(): void {
    if (this.selectedBundle && this.recommendedBundles.some(product => product.id === this.selectedBundle?.id)) {
      return;
    }

    this.selectedBundle = this.recommendedBundles[0] ?? null;
  }

  private matchesGoal(bundle: Product): boolean {
    switch (this.selectedGoal) {
      case 'LEAN':
        return this.getBundleAverageCalories(bundle) <= 550 || this.hasAnyBundleTag(bundle, ['LEAN', 'LOW_CARB']);
      case 'PERFORMANCE':
        return this.matchesGuidedTag(bundle, 'SPORTS');
      case 'MUSCLE_GAIN':
        return this.getBundleAverageProtein(bundle) >= 30 || this.hasAnyBundleTag(bundle, ['MUSCLE_GAIN', 'HIGH_PROTEIN', 'RECOVERY']);
      case 'BALANCED':
        return true;
    }
  }

  private matchesPreference(bundle: Product): boolean {
    switch (this.selectedPreference) {
      case 'HIGH_PROTEIN':
        return this.getBundleAverageProtein(bundle) >= 30 || this.hasAnyBundleTag(bundle, ['HIGH_PROTEIN', 'SPORTS']);
      case 'LOW_CARB':
        return this.getBundleAverageCarbs(bundle) <= 30 || this.hasBundleTag(bundle, 'LOW_CARB');
      case 'VEGAN':
        return this.hasBundleTag(bundle, 'VEGAN');
      case 'ALL':
        return true;
    }
  }

  private matchesTags(bundle: Product): boolean {
    return this.selectedTags.every(tag => this.matchesGuidedTag(bundle, tag));
  }

  private matchesGuidedTag(bundle: Product, tag: GuidedTag): boolean {
    switch (tag) {
      case 'SPORTS':
        return this.hasAnyBundleTag(bundle, ['SPORTS', 'FITNESS', 'PERFORMANCE']) || this.getBundleAverageProtein(bundle) >= 30;
      case 'POST_WORKOUT':
        return this.hasAnyBundleTag(bundle, ['POST_WORKOUT', 'RECOVERY']) || (this.getBundleAverageProtein(bundle) >= 30 && this.getBundleAverageCarbs(bundle) >= 20);
      case 'ENDURANCE':
        return this.hasBundleTag(bundle, 'ENDURANCE') || this.getBundleAverageCarbs(bundle) >= 35;
      case 'HIGH_PROTEIN':
        return this.hasBundleTag(bundle, 'HIGH_PROTEIN') || this.getBundleAverageProtein(bundle) >= 30;
      case 'LOW_CARB':
        return this.hasBundleTag(bundle, 'LOW_CARB') || this.getBundleAverageCarbs(bundle) <= 30;
      case 'VEGAN':
        return this.hasBundleTag(bundle, 'VEGAN');
    }
  }

  private hasBundleTag(bundle: Product, tag: string): boolean {
    const normalizedTag = tag.toUpperCase();
    return this.getBundleTags(bundle).includes(normalizedTag);
  }

  private hasAnyBundleTag(bundle: Product, tags: string[]): boolean {
    return tags.some(tag => this.hasBundleTag(bundle, tag));
  }

  private getBundleTags(bundle: Product | null): string[] {
    if (!bundle) {
      return [];
    }

    const directTags = bundle.tags ?? [];
    const mealTags = (bundle.bundledProductIds ?? [])
      .map(productId => this.products.find(product => product.id === productId && product.type === 'SIMPLE_PRODUCT'))
      .filter((product): product is Product => Boolean(product))
      .reduce<string[]>((allTags, product) => [...allTags, ...(product.tags ?? [])], []);

    return Array.from(new Set([...directTags, ...mealTags].map(tag => tag.toUpperCase())));
  }

  private getBundleAverageCalories(bundle: Product): number {
    return this.getBundleMetricAverage(bundle, 'calories');
  }

  private getBundleAverageProtein(bundle: Product): number {
    return this.getBundleMetricAverage(bundle, 'protein');
  }

  private getBundleAverageCarbs(bundle: Product): number {
    return this.getBundleMetricAverage(bundle, 'carbs');
  }

  private getBundleMetricAverage(bundle: Product, key: 'calories' | 'protein' | 'carbs'): number {
    const meals = (bundle.bundledProductIds ?? [])
      .map(productId => this.products.find(product => product.id === productId && product.type === 'SIMPLE_PRODUCT'))
      .filter((product): product is Product => Boolean(product));

    if (!meals.length) {
      return Number(bundle[key] ?? 0);
    }

    const total = meals.reduce((sum, meal) => sum + Number(meal[key] ?? 0), 0);
    return total / meals.length;
  }

  private sortProducts(products: Product[]): Product[] {
    return [...products].sort((a, b) =>
      Number(b.featured) - Number(a.featured)
      || (a.featuredOrder ?? Number.MAX_SAFE_INTEGER) - (b.featuredOrder ?? Number.MAX_SAFE_INTEGER)
      || a.name.localeCompare(b.name)
    );
  }

  private roundCurrency(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
