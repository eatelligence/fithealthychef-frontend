import {DeliveryAddress} from "../../../shared/models/delivery-address.model";

export interface AuthResponse {
  accessToken: string;
  me: MeResponse;
}

export interface MeResponse {
  id: string;
  email: string;
  passwordChangeRequired: boolean;
  passwordChangeRecommended: boolean;
  passwordChangedAt: string | null;
  firstName: string;
  lastName: string;
  phone: string | null;
  deliveryAddress: DeliveryAddress | null;
  roles: string[];
  active: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  password: string;
}

export interface UpdateMeRequest {
  firstName: string;
  lastName: string;
  phone: string;

  deliveryAddress: DeliveryAddress;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
