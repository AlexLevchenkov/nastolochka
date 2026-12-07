import type { AdminNavigationItem, AdminOrder } from "./types";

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

export function calculateOrderMetrics(
  orders: Pick<AdminOrder, "total" | "createdAt">[],
  now: Date = new Date(),
) {
  const totalAmount = orders.reduce((sum, order) => sum + order.total, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - 6 + index);
    return date;
  });
  const totalsByDate = new Map<string, number>(
    days.map((date) => [date.toDateString(), 0]),
  );

  for (const order of orders) {
    const createdAt = new Date(order.createdAt);
    if (Number.isNaN(createdAt.getTime())) {
      continue;
    }
    const dateKey = new Date(
      createdAt.getFullYear(),
      createdAt.getMonth(),
      createdAt.getDate(),
    ).toDateString();
    const dayTotal = totalsByDate.get(dateKey);
    if (dayTotal !== undefined) {
      totalsByDate.set(dateKey, dayTotal + order.total);
    }
  }

  const dailyTotals = days.map((date) => totalsByDate.get(date.toDateString()) ?? 0);

  return {
    totalAmount,
    averageOrderAmount: orders.length
      ? Math.round(totalAmount / orders.length)
      : 0,
    dailyTotals,
    dayLabels: days.map((date) =>
      date.toLocaleDateString("uk-UA", { weekday: "short" }),
    ),
    weeklyTotal: dailyTotals.reduce((sum, value) => sum + value, 0),
    maxDailyAmount: Math.max(...dailyTotals, 1),
  };
}

export type OrderMetrics = ReturnType<typeof calculateOrderMetrics>;
