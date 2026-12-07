import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAdminMock = vi.hoisted(() => vi.fn());
const saveDeliveryOptionMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  requireAdmin: requireAdminMock,
  getAdminSession: async () => {
    const user = await requireAdminMock();
    return user ? { id: "session-id", user } : null;
  },
}));

vi.mock("@database/store-repository", () => ({
  storeRepository: { saveDeliveryOption: saveDeliveryOptionMock },
}));

import { PUT } from "./route";

function request(deliveryOption: Record<string, unknown>) {
  return new Request("http://localhost/api/store/delivery-options", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ deliveryOption }),
  });
}

describe("PUT /api/store/delivery-options", () => {
  beforeEach(() => {
    requireAdminMock.mockReset();
    saveDeliveryOptionMock.mockReset();
  });

  it("requires an authenticated administrator", async () => {
    requireAdminMock.mockResolvedValue(null);

    const response = await PUT(request({
      id: "post",
      label: "Пошта",
      note: "Тариф",
      price: 90,
      enabled: true,
    }));

    expect(response.status).toBe(401);
  });

  it("rejects invalid prices", async () => {
    requireAdminMock.mockResolvedValue({ id: 1 });

    const response = await PUT(request({
      id: "post",
      label: "Пошта",
      note: "Тариф",
      price: -1,
      enabled: true,
    }));

    expect(response.status).toBe(400);
    expect(saveDeliveryOptionMock).not.toHaveBeenCalled();
  });

  it("persists a validated delivery option", async () => {
    requireAdminMock.mockResolvedValue({ id: 1 });
    saveDeliveryOptionMock.mockImplementation(async (option) => option);

    const response = await PUT(request({
      id: "post",
      label: "Пошта",
      note: "Тариф",
      price: 90,
      freeFrom: 3000,
      enabled: true,
    }));

    expect(response.status).toBe(200);
    expect(saveDeliveryOptionMock).toHaveBeenCalledOnce();
  });
});
