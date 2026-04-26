import { DeliveryAddress } from '../../../shared/models/delivery-address.model';

export interface PlaceOrderRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  deliveryAddress: DeliveryAddress;
  deliveryDate: string;
}

export interface OrderItemResponse {
  itemType: string;
  productId: string;
  mealConfigurationId: string | null;
  productNameSnapshot: string;
  purchaseMode: string;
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

export interface OrderResponse {
  id: string;
  status: string;
  items: OrderItemResponse[];
  deliveryAddress: DeliveryAddress | null;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  deliveryDate: string;
  subtotal: number;
  subscriptionDiscountAmount: number;
  promoDiscountAmount: number;
  deliveryFee: number;
  deliverySurcharge: number;
  deliveryBoxCount: number;
  deliveryExtraBoxes: number;
  deliveryExtraBoxSurcharge: number;
  totalAmount: number;
  promoCode: string | null;
  promoDiscountPercent: number;
  deliveryRuleName: string | null;
  paymentStatus: string;
  manualOverride: boolean;
  automationEnabled: boolean;
  externalDeliveryProvider: string | null;
  externalDeliveryReference: string | null;
  lastTrackingSyncAt: string | null;
  internalNotes: string | null;
  createdAt: string | null;
}

export interface AdminUpdateOrderRequest {
  status: string;
  paymentStatus: string;
  internalNotes: string;
  manualOverride: boolean;
  automationEnabled: boolean;
}
