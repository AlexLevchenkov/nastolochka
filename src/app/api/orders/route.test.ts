import { beforeEach, describe, expect, it, vi } from "vitest";

const findOrderMock = vi.hoisted(() => vi.fn());
const findProductsMock = vi.hoisted(() => vi.fn());
const createOrderMock = vi.hoisted(() => vi.fn());

vi.mock("@prisma-lib/client", () => ({
  prisma: {
    customerOrder: {
      findUnique: findOrderMock,
      create: createOrderMock,
    },
    product: { findMany: findProductsMock },
  },
}));

import { POST } from "./route";

function request(body: Record<string, unknown>) {
  return new Request("http://localhost/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/orders", () => {
  beforeEach(() => {
    findOrderMock.mockReset();
    findProductsMock.mockReset();
    createOrderMock.mockReset();
  });

  it("rejects an empty cart", async () => {
    const response = await POST(request({
      idempotencyKey: "idem-key-123456",
      customerName: "Олена Коваленко",
      phone: "+380671234567",
      email: "olena@example.com",
      city: "Київ",
      deliveryMethod: "pickup",
      items: [],
    }));

    expect(response.status).toBe(400);
  });

  it("creates an order using server product prices", async () => {
    findOrderMock.mockResolvedValue(null);
    findProductsMock.mockResolvedValue([
      { id: 1, name: "Каскадія", price: 1890 },
    ]);
    createOrderMock.mockResolvedValue({
      number: "NS-ABC123",
      total: 1890,
      status: "Нове",
    });

    const response = await POST(request({
      idempotencyKey: "idem-key-123456",
      customerName: "Олена Коваленко",
      phone: "+380671234567",
      email: "olena@example.com",
      city: "Київ",
      deliveryMethod: "pickup",
      items: [{ productId: 1, quantity: 1 }],
    }));

    expect(response.status).toBe(201);
  });

  it("returns an existing order for an idempotency key", async () => {
    findOrderMock.mockResolvedValue({
      number: "NS-ABC123",
      total: 1890,
      status: "Нове",
    });

    const response = await POST(request({
      idempotencyKey: "idem-key-123456",
      customerName: "Олена Коваленко",
      phone: "+380671234567",
      email: "olena@example.com",
      city: "Київ",
      deliveryMethod: "pickup",
      items: [{ productId: 1, quantity: 1 }],
    }));

    expect(response.status).toBe(200);
  });
});
