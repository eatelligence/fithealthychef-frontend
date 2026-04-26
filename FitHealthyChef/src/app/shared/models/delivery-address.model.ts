export type DeliveryType = 'RESIDENTIAL' | 'BUSINESS';

export interface DeliveryAddress {
  addressLine1: string;
  addressLine2: string;
  suburb: string;
  state: string;
  postcode: string;
  deliveryType: DeliveryType;
  deliveryNotes: string;
}
