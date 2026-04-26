export type IngredientCategory = 'PROTEIN' | 'SIDE' | 'SAUCE' | 'EXTRA';
export type ProteinType = 'CHICKEN' | 'BEEF' | 'FISH' | 'VEGAN' | 'LAMB' | 'TURKEY' | 'OTHER';

export interface Ingredient {
  id: string;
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
