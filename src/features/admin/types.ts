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
};

export type AdminNavigationItem = {
  id: AdminSection;
  label: string;
  icon: IconName;
};
