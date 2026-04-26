export interface MealItemRequest {
  ingredientId: string;
  grams?: number | null;
  qty?: number | null;
}

export interface CalculateMealRequest {
  items: MealItemRequest[];
}

export interface SaveMealConfigurationRequest {
  productId: string;
  items: MealItemRequest[];
}
