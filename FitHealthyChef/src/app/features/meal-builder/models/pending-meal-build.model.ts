import { MealItemRequest } from './meal-request.model';

export interface PendingMealBuild {
  productId: string;
  items: MealItemRequest[];
  quantity: number;
  purchaseMode: 'SINGLE' | 'SUBSCRIPTION';
  subscriptionDurationWeeks: number | null;
  promoCode: string | null;
  promoDiscountPercent: number;
}
