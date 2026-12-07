import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAdminMock = vi.hoisted(() => vi.fn());
const getCheckoutConfigurationMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  requireAdmin: requireAdminMock,
  getAdminSession: async () => {
    const user = await requireAdminMock();
    return user ? { id: "session-id", user } : null;
  },
}));

vi.mock("@database/store-repository", () => ({
  storeRepository: {
    getCheckoutConfiguration: getCheckoutConfigurationMock,
  },
}));

import { GET } from "./route";

describe("GET /api/admin/checkout-config", () => {
  beforeEach(() => {
    requireAdminMock.mockReset();
    getCheckoutConfigurationMock.mockReset();
  });

  it("requires an authenticated administrator", async () => {
    requireAdminMock.mockResolvedValue(null);

    const response = await GET(
      new Request("http://localhost/api/admin/checkout-config"),
    );

    expect(response.status).toBe(401);
  });

  it("returns inactive options for admin management", async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: "admin" });
    getCheckoutConfigurationMock.mockResolvedValue({
      deliveryOptions: [],
      promotions: [{ code: "OLD10", discountPercent: 10, enabled: false }],
    });

    const response = await GET(
      new Request("http://localhost/api/admin/checkout-config"),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      promotions: [{ code: "OLD10", enabled: false }],
    });
  });
});
