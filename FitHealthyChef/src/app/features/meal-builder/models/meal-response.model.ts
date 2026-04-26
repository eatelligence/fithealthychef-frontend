import { IngredientCategory } from '../../../shared/models/ingredient.model';

export interface MealItemCalculationResponse {
  ingredientId: string;
  ingredientName: string;
  slug: string;
  category: IngredientCategory;
  grams: number | null;
  qty: number | null;
  unitPrice: number;
  totalPrice: number;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  allergens: string[];
}

export interface MealCalculationResponse {
  items: MealItemCalculationResponse[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
  totalPrice: number;
  allergens: string[];
}

export interface MealConfigurationResponse {
  id: string;
  userId: string;
  productId: string;
  items: MealItemCalculationResponse[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
  totalPrice: number;
  allergens: string[];
  createdAt: string;
  updatedAt: string;
}
