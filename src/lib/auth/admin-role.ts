export type AdminRole = "owner" | "admin";

export function isAdminRole(role: unknown): role is AdminRole {
  return role === "owner" || role === "admin";
}
