import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminPage } from "@admin";
import { getAdminSession } from "@lib/auth/admin-auth";

export const metadata: Metadata = {
  title: "Адмінпанель · Настолочка",
  description: "Панель керування магазином Настолочка.",
};

// Session validation requires request-time rendering, so this route cannot be statically prerendered.
export const instant = false;

export default async function AdminRoute() {
  const cookieStore = await cookies();
  const cookieHeader = cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${encodeURIComponent(cookie.value)}`)
    .join("; ");
  const session = await getAdminSession(
    new Request("http://localhost", {
      headers: { cookie: cookieHeader },
    }),
  );
  if (!session) {
    redirect("/admin/login");
  }
  return (
    <AdminPage
      adminUser={{
        username: session.user.username,
        role: session.user.role === "owner" ? "owner" : "admin",
      }}
    />
  );
}
