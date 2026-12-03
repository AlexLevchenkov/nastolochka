import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  product: {
    findMany: vi.fn(),
  },
  category: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  customerOrder: {
    findMany: vi.fn(),
  },
  storeSettings: {
    findUnique: vi.fn(),
  },
}));

vi.mock("server-only", () => ({}));
vi.mock("@prisma-lib/client", () => ({
  prisma: prismaMock,
}));

import { PrismaStoreRepository } from "./prisma-store-repository";

describe("PrismaStoreRepository", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("maps Prisma snapshot data to StoreSnapshot", async () => {
    prismaMock.product.findMany.mockResolvedValue([
      {
        id: 1,
        name: "Каскадія",
        subtitle: "Опис",
        category: { name: "Сімейні" },
        price: 1890,
        oldPrice: 2100,
        color: "#d7ded1",
        ink: "#284f45",
        art: "forest",
        players: "1–4",
        duration: "30–45",
        age: "10+",
        badge: "Хіт",
      },
    ]);
    prismaMock.category.findMany.mockResolvedValue([
      {
        name: "Сімейні",
        icon: "home",
        detail: "Час разом",
        color: "#d7ded1",
      },
    ]);
    prismaMock.customerOrder.findMany.mockResolvedValue([]);
    prismaMock.storeSettings.findUnique.mockResolvedValue({
      storeName: "Nastolochka",
      slogan: "Місце гри",
      contactEmail: "hello@example.com",
      coverImprint: "woodland",
      sampleProductDescription: "Опис магазину",
    });

    const snapshot = await new PrismaStoreRepository().getSnapshot();

    expect(snapshot.products[0]?.category).toBe("Сімейні");
    expect(snapshot.settings.storeName).toBe("Nastolochka");
  });

  it("rejects deleting a category with linked products", async () => {
    prismaMock.category.findUnique.mockResolvedValue({
      id: 1,
      name: "Сімейні",
      _count: { products: 3 },
    });

    await expect(
      new PrismaStoreRepository().deleteCategory("Сімейні"),
    ).rejects.toThrow("Неможливо видалити категорію");
    expect(prismaMock.category.delete).not.toHaveBeenCalled();
  });

  it("deletes an unused category", async () => {
    prismaMock.category.findUnique.mockResolvedValue({
      id: 1,
      name: "Сімейні",
      _count: { products: 0 },
    });

    await new PrismaStoreRepository().deleteCategory("Сімейні");

    expect(prismaMock.category.delete).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });
});
