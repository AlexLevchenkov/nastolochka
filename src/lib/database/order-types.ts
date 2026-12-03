export type OrderStatus = "Нове" | "В обробці" | "Відправлено" | "Виконано";
export type DeliveryMethod = "post" | "pickup";

export type CreateOrderItem = {
  productId: number;
  quantity: number;
};

export type CreateOrderRequest = {
  idempotencyKey: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  deliveryMethod: DeliveryMethod;
  branch?: string;
  comment?: string;
  promotionCode?: string;
  items: CreateOrderItem[];
};

export type OrderItem = CreateOrderItem & {
  id: number;
  name: string;
  price: number;
};

export type CustomerOrder = {
  id: number;
  number: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  deliveryMethod: DeliveryMethod;
  branch?: string;
  comment?: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
};
