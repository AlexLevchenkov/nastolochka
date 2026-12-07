import { Icon } from "@components/store/icon";
import { hasCategory } from "@catalog/category-utils";
import { formatAdminMoney } from "../data";
import type { OrderMetrics } from "../data";
import type { AdminOrder, AdminProduct } from "../types";

export function OverviewPanel({
  products,
  orders,
  categories,
  metrics,
}: {
  products: AdminProduct[];
  orders: AdminOrder[];
  categories: string[];
  metrics: OrderMetrics;
}) {
  const newOrders = orders.filter((order) => order.status === "Нове").length;
  const totalCategoryAssignments = products.reduce(
    (total, product) => total + product.categories.length,
    0,
  );
  const metricCards = [
    ["Сума замовлень", formatAdminMoney(metrics.totalAmount), "bag", `${orders.length} замовлень у базі`],
    ["Замовлення", String(orders.length), "clock", `${newOrders} нових`],
    ["Середня сума", formatAdminMoney(metrics.averageOrderAmount), "crown", "На одне замовлення"],
    ["Товари в каталозі", String(products.length), "dice", `${categories.length} категорій у базі`],
  ] as const;

  return (
    <>
      <div className="mb-7 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
        {metricCards.map(([label, value, icon, note]) => (
          <section
            key={label}
            className="min-w-0 rounded-2xl border border-[#e0e4d8] bg-white p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm text-[#68745e]">{label}</h2>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf1e6]">
                <Icon name={icon} />
              </span>
            </div>
            <p className="mt-4 text-3xl font-semibold tracking-tight">{value}</p>
            <p className="mt-3 text-xs text-[#6a765f]">{note}</p>
          </section>
        ))}
      </div>

      <div className="mb-7 grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section className="min-w-0 rounded-2xl border border-[#e0e4d8] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Сума замовлень за тиждень</h2>
            <span className="rounded-lg bg-[#f0f3e9] px-3 py-2 text-xs">
              Останні 7 днів
            </span>
          </div>
          <div className="mt-5 flex items-baseline gap-3">
            <strong className="text-3xl">{formatAdminMoney(metrics.weeklyTotal)}</strong>
            <span className="text-xs text-[#6a765f]">у замовленнях</span>
          </div>
          <div
            role="img"
            aria-label={`Сума замовлень за останні 7 днів: ${formatAdminMoney(metrics.weeklyTotal)}; найбільше за день ${formatAdminMoney(metrics.maxDailyAmount)}`}
            className="mt-7 grid h-48 grid-cols-7 items-end gap-2 border-b border-dashed border-[#d6decb] md:gap-4"
          >
            {metrics.dailyTotals.map((value, index) => (
              <div
                key={index}
                className="flex h-full flex-col justify-end gap-2 text-center"
              >
                <span className="text-xs text-[#69755e]">
                  {value ? `${(value / 1000).toFixed(1)}к` : "0"}
                </span>
                <div
                  className={`mx-auto w-full max-w-12 rounded-t-md ${
                    value === metrics.maxDailyAmount ? "bg-[#df997b]" : "bg-[#b9cbaa]"
                  }`}
                  style={{ height: `${Math.max(2, (value / metrics.maxDailyAmount) * 75)}%` }}
                />
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-7 gap-2 text-center text-xs text-[#69755e]">
            {metrics.dayLabels.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
        </section>

        <section className="min-w-0 rounded-2xl border border-[#e0e4d8] bg-white p-6">
          <h2 className="font-semibold">Категорії магазину</h2>
          <p className="mt-2 text-sm text-[#69755e]">
            Розподіл призначень товарів у каталозі
          </p>
          <div className="mt-6 space-y-5">
            {categories.map((category, index) => {
              const count = products.filter(
                (product) => hasCategory(product.categories, category),
              ).length;
              const percent = totalCategoryAssignments
                ? Math.round((count / totalCategoryAssignments) * 100)
                : 0;
              return (
                <div key={category}>
                  <div className="mb-2 flex justify-between gap-2 text-sm">
                    <span>{category}</span>
                    <span>
                      {count} ігор · {percent}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#f0f2ea]">
                    <div
                      className={`h-full rounded-full ${
                        index % 2 ? "bg-[#e0ae90]" : "bg-[#a3b792]"
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
