export interface CartItemResponse {
  itemType: 'SIMPLE_PRODUCT' | 'CUSTOM_MEAL' | 'BUNDLE';
  productId: string;
  mealConfigurationId: string | null;
  productNameSnapshot: string;
  purchaseMode: 'SINGLE' | 'SUBSCRIPTION';
  subscriptionDurationWeeks: number | null;
  promoCode: string | null;
  unitPrice: number;
  quantity: number;
  mealCount: number;
  baseLineAmount: number;
  subscriptionDiscountPercent: number;
  subscriptionDiscountAmount: number;
  promoDiscountPercent: number;
  promoDiscountAmount: number;
  finalLineAmount: number;
}

export interface CartResponse {
  id: string;
  userId: string;
  items: CartItemResponse[];
  subtotalAmount: number;
  subscriptionDiscountAmount: number;
  promoDiscountAmount: number;
  totalAmount: number;
  totalItems: number;
}

export interface AddCustomMealToCartRequest {
  productId: string;
  mealConfigurationId: string;
  quantity: number;
  purchaseMode: 'SINGLE' | 'SUBSCRIPTION';
  subscriptionDurationWeeks: number | null;
  promoCode: string | null;
  promoDiscountPercent: number;
}

export interface AddSimpleProductToCartRequest {
  productId: string;
  quantity: number;
  purchaseMode: 'SINGLE' | 'SUBSCRIPTION';
  subscriptionDurationWeeks: number | null;
  promoCode: string | null;
  promoDiscountPercent: number;
}

export interface UpdateCartItemQuantityRequest {
  quantity: number;
}
