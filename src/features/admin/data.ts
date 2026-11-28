import type { AdminNavigationItem, DemoOrder } from "./types";

export const adminNavigation: AdminNavigationItem[] = [
  { id: "overview", label: "Огляд магазину", icon: "grid" },
  { id: "products", label: "Товари", icon: "dice" },
  { id: "orders", label: "Замовлення", icon: "bag" },
  { id: "categories", label: "Категорії", icon: "home" },
  { id: "settings", label: "Налаштування", icon: "sliders" },
];

export const demoOrders: DemoOrder[] = [
  { id: "1048", customer: "Олена Коваленко", city: "Київ", product: 1, quantity: 2, status: "Нове", day: 0 },
  { id: "1047", customer: "Андрій Мельник", city: "Львів", product: 2, quantity: 1, status: "В обробці", day: 1 },
  { id: "1046", customer: "Марія Бондар", city: "Дніпро", product: 5, quantity: 2, status: "Відправлено", day: 2 },
  { id: "1045", customer: "Ігор Шевченко", city: "Одеса", product: 3, quantity: 1, status: "Нове", day: 3 },
  { id: "1044", customer: "Софія Ткаченко", city: "Вінниця", product: 4, quantity: 1, status: "Виконано", day: 4 },
  { id: "1043", customer: "Дмитро Лисенко", city: "Полтава", product: 6, quantity: 3, status: "Виконано", day: 5 },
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
