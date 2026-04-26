import { IngredientCategory, ProteinType } from '../../../shared/models/ingredient.model';
import { ProductType } from '../../../shared/models/product.model';

export interface AdminProductRequest {
  name: string;
  slug: string;
  type: ProductType;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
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

export interface AdminIngredientRequest {
  name: string;
  slug: string;
  category: IngredientCategory;
  proteinType?: ProteinType | null;
  description: string;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatsPer100g: number;
  pricePer100g: number;
  gramsPerQty?: number | null;
  allergens: string[];
  tags: string[];
  active: boolean;
}
