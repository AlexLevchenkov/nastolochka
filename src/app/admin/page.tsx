import type { Metadata } from "next";
import { AdminPage } from "@admin";

export const metadata: Metadata = {
  title: "Адмінпанель · демо",
  description: "Демонстраційна панель керування магазином Настолочка.",
};

export default function AdminRoute() {
  return <AdminPage />;
}
