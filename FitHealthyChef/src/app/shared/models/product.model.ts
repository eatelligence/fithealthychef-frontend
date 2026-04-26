export type ProductType = 'CUSTOM_MEAL' | 'SIMPLE_PRODUCT' | 'BUNDLE';

export interface Product {
  id: string;
  name: string;
  slug: string;
  type: ProductType;
  description: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fats: number | null;
  basePrice: number;
  subscriptionDiscountPercent: number;
  subscriptionDiscountTwoWeeksPercent: number;
  subscriptionDiscountThreeWeeksPercent: number;
  subscriptionAvailable: boolean;
  singlePurchaseAvailable: boolean;
  featured: boolean;
  featuredOrder: number | null;
  tags: string[];
  bundledProductIds: string[];
  bundleMealCount: number | null;
  active: boolean;
}
