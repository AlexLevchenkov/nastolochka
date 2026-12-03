import Link from "next/link";
import { Icon } from "@components/store/icon";
import { adminNavigation } from "../data";
import type { AdminSection } from "../types";

export function AdminSidebar({
  page,
  newOrders,
  onNavigate,
  role,
}: {
  page: AdminSection;
  newOrders: number;
  onNavigate: (page: AdminSection) => void;
  role: "owner" | "admin";
}) {
  return (
    <aside className="flex flex-col border-b border-[#e0e4d8] bg-[#fafbf7] p-5 lg:min-h-screen lg:border-r lg:border-b-0">
      <Link
        href="/"
        aria-label="Nastolochka — повернутися до магазину"
        className="flex min-h-14 items-center gap-2 text-left focus-visible:ring-2"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e9987d]">
          <Icon name="dice" />
        </span>
        <span className="font-serif text-2xl font-bold tracking-tight">
          Nastolochka<span className="text-[#b7654c]">.</span>
        </span>
      </Link>
      <p className="mb-7 ml-11 text-xs text-[#69755e]">Панель адміністратора</p>
      <p className="mb-3 hidden px-3 text-xs font-semibold tracking-widest text-[#6d7763] lg:block">
        ВАШ МАГАЗИН
      </p>
      <nav
        aria-label="Розділи адмінпанелі"
        className="flex gap-2 overflow-x-auto lg:flex-col"
      >
        {adminNavigation
          .filter((item) => item.id !== "administrators" || role === "owner")
          .map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            aria-current={page === item.id ? "page" : undefined}
            className={`flex min-h-12 shrink-0 items-center gap-3 rounded-xl px-3 text-left text-sm focus-visible:ring-2 ${
              page === item.id
                ? "bg-[#e7eddf] font-semibold text-[#3e5935]"
                : "hover:bg-[#eff2e8]"
            }`}
          >
            <Icon name={item.icon} />
            {item.label}
            {item.id === "orders" && newOrders > 0 && (
              <span className="ml-auto rounded-md bg-[#eed9c8] px-2 py-1 text-xs">
                {newOrders}
              </span>
            )}
          </button>
        ))}
      </nav>
      <div className="mt-auto hidden pt-16 lg:block">
        <div className="rounded-xl border border-[#e1e5d8] bg-[#f0f3e9] p-4">
          <Icon name="sun" />
          <p className="mt-3 font-serif text-lg">Більше хороших ігор.</p>
          <p className="mt-2 text-sm leading-6 text-[#69755e]">
            Місце для великих ідей вашого маленького магазину.
          </p>
        </div>
      </div>
      <Link
        href="/"
        className="mt-5 flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm hover:bg-[#eff2e8] focus-visible:ring-2"
      >
        <Icon name="arrow" />
        Повернутись до магазину
      </Link>
    </aside>
  );
}
