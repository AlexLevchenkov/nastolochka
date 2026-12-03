import type { IconName } from "@components/store/icon";

export type AdminSection =
  | "overview"
  | "products"
  | "orders"
  | "categories"
  | "settings"
  | "administrators";

export type AdminProduct = {
  id: number;
  name: string;
  category: string;
  price: number;
  color: string;
  ink: string;
  badge?: string;
};

export type OrderStatus = "Нове" | "В обробці" | "Відправлено" | "Виконано";

export type DemoOrder = {
  id: string;
  customer: string;
  city: string;
  product: number;
  quantity: number;
  status: OrderStatus;
  day: number;
};

export type AdminOrder = DemoOrder & {
  game: AdminProduct;
  total: number;
  databaseId?: number;
  number?: string;
  phone?: string;
  email?: string;
  branch?: string;
  comment?: string;
  deliveryMethod?: "post" | "pickup";
  subtotal?: number;
  discount?: number;
  shipping?: number;
  items?: Array<{
    productId: number;
    name: string;
    price: number;
    quantity: number;
  }>;
};

export type AdminNavigationItem = {
  id: AdminSection;
  label: string;
  icon: IconName;
};
