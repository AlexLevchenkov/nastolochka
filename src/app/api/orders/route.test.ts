import { beforeEach, describe, expect, it, vi } from "vitest";

const findOrderMock = vi.hoisted(() => vi.fn());
const findProductsMock = vi.hoisted(() => vi.fn());
const createOrderMock = vi.hoisted(() => vi.fn());
const findDeliveryOptionMock = vi.hoisted(() => vi.fn());
const findPromotionMock = vi.hoisted(() => vi.fn());

vi.mock("@prisma-lib/client", () => ({
  prisma: {
    customerOrder: {
      findUnique: findOrderMock,
      create: createOrderMock,
    },
    product: { findMany: findProductsMock },
    deliveryOption: { findUnique: findDeliveryOptionMock },
    promotion: { findUnique: findPromotionMock },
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
    findDeliveryOptionMock.mockReset();
    findPromotionMock.mockReset();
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
    findDeliveryOptionMock.mockResolvedValue({
      id: "pickup",
      label: "Самовивіз",
      price: 0,
      freeFrom: null,
      enabled: true,
    });
    findPromotionMock.mockResolvedValue(null);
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
    expect(createOrderMock.mock.calls[0]?.[0].data).toMatchObject({
      deliveryLabel: "Самовивіз",
      discount: 0,
      shipping: 0,
      total: 1890,
    });
  });

  it("rejects unpublished products at checkout", async () => {
    findOrderMock.mockResolvedValue(null);
    findProductsMock.mockResolvedValue([]);

    const response = await POST(request({
      idempotencyKey: "idem-key-123456",
      customerName: "Олена Коваленко",
      phone: "+380671234567",
      email: "olena@example.com",
      city: "Київ",
      deliveryMethod: "pickup",
      items: [{ productId: 1, quantity: 1 }],
    }));

    expect(response.status).toBe(400);
    expect(findProductsMock).toHaveBeenCalledWith({
      where: { id: { in: [1] }, isPublished: true },
    });
    expect(createOrderMock).not.toHaveBeenCalled();
  });

  it("uses enabled database promotions and delivery pricing", async () => {
    findOrderMock.mockResolvedValue(null);
    findProductsMock.mockResolvedValue([
      { id: 1, name: "Каскадія", price: 1890 },
    ]);
    findDeliveryOptionMock.mockResolvedValue({
      id: "post",
      label: "Пошта",
      price: 120,
      freeFrom: 3000,
      enabled: true,
    });
    findPromotionMock.mockResolvedValue({
      code: "NASTO10",
      discountPercent: 10,
      enabled: true,
    });
    createOrderMock.mockResolvedValue({
      number: "NS-ABC123",
      total: 1821,
      status: "Нове",
    });

    const response = await POST(request({
      idempotencyKey: "idem-key-123456",
      customerName: "Олена Коваленко",
      phone: "+380671234567",
      email: "olena@example.com",
      city: "Київ",
      deliveryMethod: "post",
      branch: "Відділення 12",
      promotionCode: "nasto10",
      items: [{ productId: 1, quantity: 1 }],
    }));

    expect(response.status).toBe(201);
    expect(createOrderMock.mock.calls[0]?.[0].data).toMatchObject({
      deliveryLabel: "Пошта",
      discount: 189,
      shipping: 120,
      total: 1821,
    });
  });

  it("rejects a disabled delivery option", async () => {
    findOrderMock.mockResolvedValue(null);
    findProductsMock.mockResolvedValue([
      { id: 1, name: "Каскадія", price: 1890 },
    ]);
    findDeliveryOptionMock.mockResolvedValue({
      id: "post",
      label: "Пошта",
      price: 120,
      freeFrom: null,
      enabled: false,
    });

    const response = await POST(request({
      idempotencyKey: "idem-key-123456",
      customerName: "Олена Коваленко",
      phone: "+380671234567",
      email: "olena@example.com",
      city: "Київ",
      deliveryMethod: "post",
      branch: "Відділення 12",
      items: [{ productId: 1, quantity: 1 }],
    }));

    expect(response.status).toBe(400);
    expect(createOrderMock).not.toHaveBeenCalled();
  });

  it.each([
    { scenario: "unknown", code: "UNKNOWN", promotion: null },
    {
      scenario: "disabled",
      code: "OFF10",
      promotion: { code: "OFF10", discountPercent: 10, enabled: false },
    },
  ])(
    "allows checkout with a $scenario promotion without applying a discount",
    async ({ code, promotion }) => {
      findOrderMock.mockResolvedValue(null);
      findProductsMock.mockResolvedValue([
        { id: 1, name: "Каскадія", price: 1890 },
      ]);
      findDeliveryOptionMock.mockResolvedValue({
        id: "pickup",
        label: "Самовивіз",
        price: 0,
        freeFrom: null,
        enabled: true,
      });
      findPromotionMock.mockResolvedValue(promotion);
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
        promotionCode: code,
        items: [{ productId: 1, quantity: 1 }],
      }));

      expect(response.status).toBe(201);
      expect(createOrderMock.mock.calls[0]?.[0].data).toMatchObject({
        discount: 0,
        total: 1890,
      });
    },
  );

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
