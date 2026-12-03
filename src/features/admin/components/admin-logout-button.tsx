"use client";

export function AdminLogoutButton({
  onLogout,
}: {
  onLogout: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onLogout}
      className="min-h-11 rounded-lg border border-[#ccd4c4] px-3 text-[#455342]"
    >
      Вийти
    </button>
  );
}
