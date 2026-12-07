import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAdminMock = vi.hoisted(() => vi.fn());
const findUniqueMock = vi.hoisted(() => vi.fn());
const updateMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  requireAdmin: requireAdminMock,
  getAdminSession: async () => {
    const user = await requireAdminMock();
    return user ? { id: "session-id", user } : null;
  },
}));

vi.mock("@prisma-lib/client", () => ({
  prisma: {
    customerOrder: {
      findUnique: findUniqueMock,
      update: updateMock,
    },
  },
}));

import { PATCH } from "./route";

describe("PATCH /api/admin/orders/[id]/status", () => {
  beforeEach(() => {
    requireAdminMock.mockReset();
    findUniqueMock.mockReset();
    updateMock.mockReset();
  });

  it("requires authentication", async () => {
    requireAdminMock.mockResolvedValue(null);
    const response = await PATCH(
      new Request("http://localhost/api/admin/orders/1/status", {
        method: "PATCH",
        body: JSON.stringify({ status: "В обробці" }),
      }),
      { params: Promise.resolve({ id: "1" }) },
    );
    expect(response.status).toBe(401);
  });

  it("updates an order status", async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: "owner" });
    findUniqueMock.mockResolvedValue({ id: 1, number: "NS-ABC123" });
    updateMock.mockResolvedValue({
      id: 1,
      number: "NS-ABC123",
      status: "В обробці",
      updatedAt: new Date(),
    });

    const response = await PATCH(
      new Request("http://localhost/api/admin/orders/1/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "В обробці" }),
      }),
      { params: Promise.resolve({ id: "1" }) },
    );
    expect(response.status).toBe(200);
  });
});
