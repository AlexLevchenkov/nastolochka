import { storeAdmin } from "@/lib/demo/store-data";
import { adminNavigation } from "../data";
import type { AdminSection } from "../types";

export function AdminHeader({ page }: { page: AdminSection }) {
  const sectionName =
    adminNavigation.find((item) => item.id === page)?.label ?? "Огляд магазину";
  const adminUser = storeAdmin.user;

  return (
    <header className="flex min-h-20 flex-wrap items-center justify-between gap-3 border-b border-[#e0e4d8] bg-[#fafbf7] px-5 py-4 md:px-8">
      <p className="text-sm text-[#68745e]">
        Панель керування <span className="mx-2">/</span>
        <span className="text-[#344631]">{sectionName}</span>
      </p>
      <div className="flex items-center gap-4">
        <span className="rounded-full border border-[#ddc3a8] bg-[#fbf0e2] px-3 py-1.5 text-xs text-[#7d5937]">
          PostgreSQL · демоадмінка
        </span>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e9d4c4] text-sm font-semibold">
          {adminUser.initials}
        </div>
        <div className="hidden md:block">
          <p className="text-sm font-semibold">{adminUser.name}</p>
          <p className="text-xs text-[#69755e]">{adminUser.role}</p>
        </div>
      </div>
    </header>
  );
}
