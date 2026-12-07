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
  categories: string[];
  primaryCategory: string | null;
  price: number;
  color: string;
  ink: string;
  badge?: string;
  isPublished: boolean;
};

export type OrderStatus = "Нове" | "В обробці" | "Відправлено" | "Виконано";

export type AdminIdentity = {
  username: string;
  role: "owner" | "admin";
};

export type AdminOrder = {
  id: string;
  databaseId: number;
  number: string;
  customer: string;
  city: string;
  phone: string;
  email: string;
  branch?: string;
  comment?: string;
  deliveryMethod: "post" | "pickup";
  deliveryLabel: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  items: Array<{
    id: number;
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
