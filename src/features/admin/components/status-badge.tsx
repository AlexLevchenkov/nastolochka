import type { OrderStatus } from "../types";

const statusStyles: Record<OrderStatus | "Опубліковано", string> = {
  Нове: "bg-[#f7e5ce] text-[#805719]",
  "В обробці": "bg-[#e5e8f5] text-[#535b8d]",
  Відправлено: "bg-[#deedf0] text-[#326571]",
  Виконано: "bg-[#e4eddd] text-[#466537]",
  Опубліковано: "bg-[#e4eddd] text-[#466537]",
};

export function StatusBadge({
  status,
}: {
  status: OrderStatus | "Опубліковано";
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
