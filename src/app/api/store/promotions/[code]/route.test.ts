import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAdminMock = vi.hoisted(() => vi.fn());
const deletePromotionMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  requireAdmin: requireAdminMock,
  getAdminSession: async () => {
    const user = await requireAdminMock();
    return user ? { id: "session-id", user } : null;
  },
}));

vi.mock("@database/store-repository", () => ({
  storeRepository: { deletePromotion: deletePromotionMock },
}));

import { StoreEntityNotFoundError } from "@database/store-errors";
import { DELETE } from "./route";

const request = new Request("http://localhost/api/store/promotions/NASTO10", {
  method: "DELETE",
});
const context = { params: Promise.resolve({ code: "NASTO10" }) };

describe("DELETE /api/store/promotions/[code]", () => {
  beforeEach(() => {
    requireAdminMock.mockReset();
    deletePromotionMock.mockReset();
  });

  it("requires an authenticated administrator", async () => {
    requireAdminMock.mockResolvedValue(null);

    const response = await DELETE(request, context);

    expect(response.status).toBe(401);
    expect(deletePromotionMock).not.toHaveBeenCalled();
  });

  it("deletes a promotion for an administrator", async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: "admin" });

    const response = await DELETE(request, context);

    expect(response.status).toBe(200);
    expect(deletePromotionMock).toHaveBeenCalledWith("NASTO10");
  });

  it("returns not found when the promotion does not exist", async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: "admin" });
    deletePromotionMock.mockRejectedValue(
      new StoreEntityNotFoundError("Промокод не знайдено."),
    );

    const response = await DELETE(request, context);

    expect(response.status).toBe(404);
  });
});
