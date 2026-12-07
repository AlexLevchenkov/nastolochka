import { describe, expect, it } from "vitest";

import {
  adminNavigation,
  calculateOrderMetrics,
  formatAdminMoney,
  orderStatuses,
} from "./data";

describe("admin data", () => {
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

  it("calculates overview totals from persisted order dates", () => {
    const metrics = calculateOrderMetrics(
      [
        { total: 100, createdAt: "2026-12-07T12:00:00" },
        { total: 150, createdAt: "2026-12-05T12:00:00" },
        { total: 200, createdAt: "2026-12-01T12:00:00" },
        { total: 300, createdAt: "2026-11-30T12:00:00" },
      ],
      new Date("2026-12-07T12:00:00"),
    );

    expect(metrics.totalAmount).toBe(750);
    expect(metrics.averageOrderAmount).toBe(188);
    expect(metrics.weeklyTotal).toBe(450);
    expect(metrics.dailyTotals).toEqual([200, 0, 0, 0, 150, 0, 100]);
  });

  it("returns zero metrics for an empty order list", () => {
    const metrics = calculateOrderMetrics([], new Date("2026-12-07T12:00:00"));

    expect(metrics.totalAmount).toBe(0);
    expect(metrics.averageOrderAmount).toBe(0);
    expect(metrics.weeklyTotal).toBe(0);
    expect(metrics.dailyTotals).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });
});
