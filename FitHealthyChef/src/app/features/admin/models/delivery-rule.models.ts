export interface DeliveryDayWindow {
  dayOfWeek: string;
  enabled: boolean;
  cutoffTime: string;
}

export interface DeliveryZoneRule {
  id: string;
  name: string;
  active: boolean;
  postcodes: string[];
  deliveryTypes: string[];
  deliveryDays: DeliveryDayWindow[];
  deliveryAvailable: boolean;
  deliveryFee: number;
  minimumOrderAmount: number;
  maxMealsPerBox: number;
  includedBoxes: number;
  extraBoxSurcharge: number;
  bulkOrderAllowed: boolean;
  bulkThreshold: number | null;
  priority: number;
  notes: string | null;
}

export interface DeliveryZoneRuleRequest {
  name: string;
  active: boolean;
  postcodes: string[];
  deliveryTypes: string[];
  deliveryDays: DeliveryDayWindow[];
  deliveryAvailable: boolean;
  deliveryFee: number;
  minimumOrderAmount: number;
  maxMealsPerBox: number;
  includedBoxes: number;
  extraBoxSurcharge: number;
  bulkOrderAllowed: boolean;
  bulkThreshold: number | null;
  priority: number;
  notes: string | null;
}

export interface CheckDeliveryRequest {
  postcode: string;
  deliveryType: string;
  deliveryDate: string;
  totalMeals: number;
}

export interface CheckDeliveryResponse {
  available: boolean;
  deliveryFee: number;
  minimumOrderAmount: number;
  ruleName: string | null;
  cutoffTime: string | null;
  boxCount: number;
  extraBoxes: number;
  extraBoxSurcharge: number;
  deliverySurcharge: number;
  message: string;
  code?: string | null;
}
