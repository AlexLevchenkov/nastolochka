"use client";

import { Icon } from "@components/store/icon";
import { formatAdminMoney, orderStatuses } from "../data";
import type { AdminOrder, AdminSection } from "../types";
import { StatusBadge } from "./status-badge";

const buttonClass =
  "flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#dce0d3] bg-white px-4 text-sm transition hover:bg-[#eff2e8] focus-visible:ring-2 focus-visible:ring-[#72845f]";
const inputClass =
  "min-h-11 w-full min-w-0 rounded-lg border border-[#dce0d3] bg-[#fafbf7] px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#72845f]";

export function OrdersPanel({
  page,
  orders,
  query,
  status,
  onSetQuery,
  onSetStatus,
  onNavigate,
  onSelectOrder,
}: {
  page: "overview" | "orders";
  orders: AdminOrder[];
  query: string;
  status: string;
  onSetQuery: (value: string) => void;
  onSetStatus: (value: string) => void;
  onNavigate: (page: AdminSection) => void;
  onSelectOrder: (id: string) => void;
}) {
  return (
    <section className="min-w-0 overflow-hidden rounded-2xl border border-[#e0e4d8] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2 className="font-semibold">
            {page === "overview" ? "Останні замовлення" : "Усі замовлення"}
          </h2>
          <p className="mt-1 text-xs text-[#69755e]">
            Реальні заявки з магазину
          </p>
        </div>
        {page === "overview" ? (
          <button onClick={() => onNavigate("orders")} className={buttonClass}>
            Усі замовлення
            <Icon name="arrow" />
          </button>
        ) : (
          <div className="flex flex-wrap gap-2">
            <input
              aria-label="Пошук замовлень"
              value={query}
              onChange={(event) => onSetQuery(event.target.value)}
              placeholder="Номер або ім’я…"
              className={`${inputClass} md:max-w-60`}
            />
            <select
              aria-label="Статус замовлення"
              value={status}
              onChange={(event) => onSetStatus(event.target.value)}
              className={inputClass}
            >
              {orderStatuses.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-y border-[#e7eadf] bg-[#f8f9f4] text-[#68745e]">
            <tr>
              {["Замовлення", "Покупець", "Товар", "Сума", "Статус", ""].map(
                (heading, index) => (
                  <th
                    key={`${heading}-${index}`}
                    className="px-5 py-4 font-medium"
                    scope="col"
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {orders.slice(0, page === "overview" ? 4 : 6).map((order) => (
              <tr
                key={order.id}
                className="border-b border-[#edf0e6] last:border-0 hover:bg-[#fafbf7]"
              >
                <td className="px-5 py-4 font-semibold">#{order.id}</td>
                <td className="px-5 py-4">
                  <p>{order.customer}</p>
                  <p className="mt-1 text-xs text-[#69755e]">{order.city}</p>
                </td>
                <td className="px-5 py-4">
                  {order.game.name} × {order.quantity}
                </td>
                <td className="whitespace-nowrap px-5 py-4 font-medium">
                  {formatAdminMoney(order.total)}
                </td>
                <td className="px-5 py-4">
                  <StatusBadge status={order.status} />
                </td>
                <td className="pr-4">
                  <button
                    onClick={() => onSelectOrder(order.id)}
                    aria-label={`Переглянути замовлення ${order.id}`}
                    className="flex min-h-11 w-11 items-center justify-center rounded-lg hover:bg-[#eaf0e1] focus-visible:ring-2"
                  >
                    <Icon name="arrow" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!orders.length && (
        <p className="p-8 text-center text-sm text-[#69755e]">
          Замовлень за цим запитом немає.
        </p>
      )}
    </section>
  );
}

export function OrderDetails({
  order,
  onClose,
  onStatusChange,
}: {
  order: AdminOrder;
  onClose: () => void;
  onStatusChange?: (status: AdminOrder["status"]) => void;
}) {
  return (
    <section className="mt-5 rounded-2xl border border-[#e0e4d8] bg-white p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-serif text-2xl">
          Замовлення #{order.number ?? order.id}
        </h2>
        <button onClick={onClose} className={buttonClass}>
          Закрити
        </button>
      </div>
      <p className="mt-4 text-sm">
        {order.customer} · {order.city}
      </p>
      {order.phone && <p className="mt-2 text-sm">{order.phone} · {order.email}</p>}
      {order.deliveryMethod && (
        <p className="mt-2 text-sm">
          Доставка: {order.deliveryMethod === "post" ? "Нова пошта" : "Самовивіз"}
          {order.branch ? ` · ${order.branch}` : ""}
        </p>
      )}
      <div className="mt-4 space-y-2">
        {(order.items ?? [{ productId: order.product, name: order.game.name, price: order.game.price, quantity: order.quantity }]).map((item) => (
          <p key={item.productId} className="text-sm">
            {item.name} × {item.quantity} · {formatAdminMoney(item.price * item.quantity)}
          </p>
        ))}
      </div>
      {order.comment && <p className="mt-4 text-sm text-[#69755e]">Коментар: {order.comment}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <StatusBadge status={order.status} />
        {onStatusChange && (
          <select
            aria-label="Змінити статус замовлення"
            value={order.status}
            onChange={(event) =>
              onStatusChange(event.target.value as AdminOrder["status"])
            }
            className={`${inputClass} max-w-52`}
          >
            {orderStatuses.filter((item) => item !== "Усі статуси").map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        )}
      </div>
    </section>
  );
}
