import { describe, expect, it } from "vitest";

import { adminNavigation, formatAdminMoney, orderStatuses } from "./data";

describe("admin demo data", () => {
  it("provides all admin navigation sections", () => {
    expect(adminNavigation.map((item) => item.id)).toEqual([
      "overview",
      "products",
      "orders",
      "categories",
      "settings",
      "administrators",
    ]);
  });

  it("provides order status filters with an all-status option", () => {
    expect(orderStatuses[0]).toBe("Усі статуси");
    expect(orderStatuses).toContain("Виконано");
  });

  it("formats Ukrainian hryvnia amounts", () => {
    expect(formatAdminMoney(0)).toBe("0 ₴");
    expect(formatAdminMoney(1234)).toBe("1\u00A0234 ₴");
  });
});
