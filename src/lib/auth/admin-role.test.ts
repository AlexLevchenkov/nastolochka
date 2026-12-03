import { describe, expect, it } from "vitest";
import { isAdminRole } from "./admin-role";

describe("admin role guard", () => {
  it("accepts owner and admin roles", () => {
    expect(isAdminRole("owner")).toBe(true);
    expect(isAdminRole("admin")).toBe(true);
  });

  it("rejects unknown roles", () => {
    expect(isAdminRole("superadmin")).toBe(false);
  });
});
