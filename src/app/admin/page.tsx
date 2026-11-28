import type { Metadata } from "next";
import { AdminPage } from "@/features/admin/admin-page";

export const metadata: Metadata = {
  title: "Адмінпанель · демо",
  description: "Демонстраційна панель керування магазином Настолочка.",
};

export default function AdminRoute() {
  return <AdminPage />;
}
