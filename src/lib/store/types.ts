export type StoreSettings = {
  storeName: string;
  slogan: string;
  contactEmail: string;
  coverImprint: string;
  sampleProductDescription: string;
};

export type DeliveryMethod = "post" | "pickup";

export type DeliveryOption = {
  id: DeliveryMethod;
  label: string;
  note: string;
  price: number;
  freeFrom?: number;
  enabled: boolean;
};

export type Promotion = {
  code: string;
  discountPercent: number;
  enabled: boolean;
};

export type CheckoutConfiguration = {
  deliveryOptions: DeliveryOption[];
  promotions: Promotion[];
};
