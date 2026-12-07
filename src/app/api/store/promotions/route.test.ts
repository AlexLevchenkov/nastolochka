import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAdminMock = vi.hoisted(() => vi.fn());
const savePromotionMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  requireAdmin: requireAdminMock,
  getAdminSession: async () => {
    const user = await requireAdminMock();
    return user ? { id: "session-id", user } : null;
  },
}));

vi.mock("@database/store-repository", () => ({
  storeRepository: { savePromotion: savePromotionMock },
}));

import { PUT } from "./route";

function request(promotion: Record<string, unknown>) {
  return new Request("http://localhost/api/store/promotions", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ promotion }),
  });
}

describe("PUT /api/store/promotions", () => {
  beforeEach(() => {
    requireAdminMock.mockReset();
    savePromotionMock.mockReset();
  });

  it("rejects unauthenticated management requests", async () => {
    requireAdminMock.mockResolvedValue(null);

    const response = await PUT(request({
      code: "NASTO10",
      discountPercent: 10,
      enabled: true,
    }));

    expect(response.status).toBe(401);
  });

  it("validates promotion discount percentages", async () => {
    requireAdminMock.mockResolvedValue({ id: 1 });

    const response = await PUT(request({
      code: "NASTO10",
      discountPercent: 101,
      enabled: true,
    }));

    expect(response.status).toBe(400);
    expect(savePromotionMock).not.toHaveBeenCalled();
  });

  it("returns a client error for duplicate codes", async () => {
    requireAdminMock.mockResolvedValue({ id: 1 });
    savePromotionMock.mockRejectedValue({ code: "P2002" });

    const response = await PUT(request({
      code: "NASTO10",
      discountPercent: 10,
      enabled: true,
    }));

    expect(response.status).toBe(400);
  });
});
