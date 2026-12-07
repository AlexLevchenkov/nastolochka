import { adminNavigation } from "../data";
import type { AdminIdentity, AdminSection } from "../types";

export function AdminHeader({
  page,
  user,
}: {
  page: AdminSection;
  user: AdminIdentity;
}) {
  const sectionName =
    adminNavigation.find((item) => item.id === page)?.label ?? "Огляд магазину";
  const initials = user.username.slice(0, 2).toLocaleUpperCase("uk-UA");
  const roleLabel = user.role === "owner" ? "Власник" : "Адміністратор";

  return (
    <header className="flex min-h-20 flex-wrap items-center justify-between gap-3 border-b border-[#e0e4d8] bg-[#fafbf7] px-5 py-4 md:px-8">
      <p className="text-sm text-[#68745e]">
        Панель керування <span className="mx-2">/</span>
        <span className="text-[#344631]">{sectionName}</span>
      </p>
      <div className="flex items-center gap-4">
        <span className="rounded-full border border-[#ddc3a8] bg-[#fbf0e2] px-3 py-1.5 text-xs text-[#7d5937]">
          PostgreSQL · дані магазину
        </span>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e9d4c4] text-sm font-semibold">
          {initials}
        </div>
        <div className="hidden md:block">
          <p className="text-sm font-semibold">{user.username}</p>
          <p className="text-xs text-[#69755e]">{roleLabel}</p>
        </div>
      </div>
    </header>
  );
}
