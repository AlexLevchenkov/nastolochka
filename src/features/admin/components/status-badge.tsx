import type { OrderStatus } from "../types";

type Status = OrderStatus | "Опубліковано" | "Не опубліковано";

const statusStyles: Record<Status, string> = {
  Нове: "bg-[#f7e5ce] text-[#805719]",
  "В обробці": "bg-[#e5e8f5] text-[#535b8d]",
  Відправлено: "bg-[#deedf0] text-[#326571]",
  Виконано: "bg-[#e4eddd] text-[#466537]",
  Опубліковано: "bg-[#e4eddd] text-[#466537]",
  "Не опубліковано": "bg-[#f3e7e4] text-[#8a5148]",
};

export function StatusBadge({
  status,
}: {
  status: Status;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
