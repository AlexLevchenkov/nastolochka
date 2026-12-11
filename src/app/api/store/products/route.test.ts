import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAdminMock = vi.hoisted(() => vi.fn());
const saveProductMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  requireAdmin: requireAdminMock,
  getAdminSession: async () => {
    const user = await requireAdminMock();
    return user ? { id: "session-id", user } : null;
  },
}));

vi.mock("@database/store-repository", () => ({
  storeRepository: {
    saveProduct: saveProductMock,
  },
}));

import { StoreInvalidInputError } from "@database/store-errors";
import { POST } from "./route";

describe("POST /api/store/products", () => {
  beforeEach(() => {
    requireAdminMock.mockReset();
    saveProductMock.mockReset();
  });

  it("returns 400 when a product uses an unknown category", async () => {
    requireAdminMock.mockResolvedValue(true);
    saveProductMock.mockRejectedValue(
      new StoreInvalidInputError('Категорію "Невідома" не знайдено.'),
    );

    const response = await POST(
      new Request("http://localhost/api/store/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: {
            id: 15,
            name: "Нова гра",
            subtitle: "Короткий опис",
            categories: ["Невідома"],
            primaryCategory: "Невідома",
            price: 990,
            oldPrice: 1200,
            color: "#d7ded1",
            ink: "#284f45",
            art: "forest",
            minPlayers: 2,
            maxPlayers: 4,
            duration: "30",
            age: "8+",
            badge: "Новинка",
            isPublished: false,
          },
        }),
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: 'Категорію "Невідома" не знайдено.',
    });
  });
});
