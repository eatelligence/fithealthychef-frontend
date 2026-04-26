export interface PromoCode {
  id: string;
  code: string;
  active: boolean;
  discountPercent: number;
  applicableProductTypes: string[];
  applicableProteinTypes: string[];
  applicableProductIds: string[];
  startsAt: string | null;
  endsAt: string | null;
}

export interface PromoCodeRequest {
  code: string;
  active: boolean;
  discountPercent: number;
  applicableProductTypes: string[];
  applicableProteinTypes: string[];
  applicableProductIds: string[];
  startsAt: string | null;
  endsAt: string | null;
}

export interface ValidatePromoCodeRequest {
  code: string;
  productType: string;
  productId: string | null;
  ingredientProteinTypes: string[];
}

export interface ValidatePromoCodeResponse {
  valid: boolean;
  message: string;
  discountPercent: number;
}
