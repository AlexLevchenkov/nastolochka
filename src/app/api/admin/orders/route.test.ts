import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAdminMock = vi.hoisted(() => vi.fn());
const findManyMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  requireAdmin: requireAdminMock,
  getAdminSession: async () => {
    const user = await requireAdminMock();
    return user ? { id: "session-id", user } : null;
  },
}));

vi.mock("@prisma-lib/client", () => ({
  prisma: {
    customerOrder: { findMany: findManyMock },
  },
}));

import { GET } from "./route";

describe("GET /api/admin/orders", () => {
  beforeEach(() => {
    requireAdminMock.mockReset();
    findManyMock.mockReset();
  });

  it("requires authentication", async () => {
    requireAdminMock.mockResolvedValue(null);
    const response = await GET(
      new Request("http://localhost/api/admin/orders"),
    );
    expect(response.status).toBe(401);
  });

  it("returns persisted orders to an administrator", async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: "owner" });
    findManyMock.mockResolvedValue([
      {
        id: 1,
        number: "NS-ABC123",
        customerName: "Олена",
        phone: "+380671234567",
        email: "olena@example.com",
        city: "Київ",
        deliveryMethod: "pickup",
        deliveryLabel: "Самовивіз",
        branch: null,
        comment: null,
        subtotal: 1890,
        discount: 0,
        shipping: 0,
        total: 1890,
        status: "Нове",
        items: [{ id: 1, productId: 1, name: "Каскадія", price: 1890, quantity: 1 }],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);

    const response = await GET(
      new Request("http://localhost/api/admin/orders"),
    );
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      orders: [
        {
          number: "NS-ABC123",
          customerName: "Олена",
          deliveryLabel: "Самовивіз",
          total: 1890,
        },
      ],
    });
  });
});
