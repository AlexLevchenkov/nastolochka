import type { AdminNavigationItem } from "./types";

export const adminNavigation: AdminNavigationItem[] = [
  { id: "overview", label: "Огляд магазину", icon: "grid" },
  { id: "products", label: "Товари", icon: "dice" },
  { id: "orders", label: "Замовлення", icon: "bag" },
  { id: "categories", label: "Категорії", icon: "home" },
  { id: "settings", label: "Налаштування", icon: "sliders" },
  { id: "administrators", label: "Адміністратори", icon: "users" },
];

export const orderStatuses = [
  "Усі статуси",
  "Нове",
  "В обробці",
  "Відправлено",
  "Виконано",
] as const;

export function formatAdminMoney(amount: number): string {
  return `${amount.toLocaleString("uk-UA")} ₴`;
}
