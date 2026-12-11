import { beforeEach, describe, expect, it, vi } from "vitest";

const prismaMock = vi.hoisted(() => ({
  product: {
    findMany: vi.fn(),
    upsert: vi.fn(),
    updateMany: vi.fn(),
  },
  productCategory: {
    deleteMany: vi.fn(),
    createMany: vi.fn(),
  },
  $transaction: vi.fn(),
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
  customerOrderItem: {
    groupBy: vi.fn(),
  },
  deliveryOption: {
    findMany: vi.fn(),
    upsert: vi.fn(),
  },
  promotion: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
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
    prismaMock.$transaction.mockImplementation((operation) =>
      operation(prismaMock),
    );
    prismaMock.customerOrderItem.groupBy.mockResolvedValue([]);
  });

  it("maps Prisma snapshot data to StoreSnapshot", async () => {
    prismaMock.product.findMany.mockResolvedValue([
      {
        id: 1,
        name: "Каскадія",
        subtitle: "Опис",
        categories: [
          { category: { name: "Сімейні" }, isPrimary: true },
          { category: { name: "Для двох" }, isPrimary: false },
        ],
        price: 1890,
        oldPrice: 2100,
        color: "#d7ded1",
        ink: "#284f45",
        art: "forest",
        minPlayers: 1,
        maxPlayers: 4,
        duration: "30–45",
        age: "10+",
        badge: "Хіт",
        isPublished: true,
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
    prismaMock.storeSettings.findUnique.mockResolvedValue({
      storeName: "Nastolochka",
      slogan: "Місце гри",
      contactEmail: "hello@example.com",
      coverImprint: "woodland",
      sampleProductDescription: "Опис магазину",
    });
    prismaMock.deliveryOption.findMany.mockResolvedValue([
      {
        id: "post",
        label: "Нова пошта",
        note: "90 ₴",
        price: 90,
        freeFrom: 3000,
        enabled: true,
      },
    ]);
    prismaMock.promotion.findMany.mockResolvedValue([
      { code: "NASTO10", discountPercent: 10, enabled: true },
    ]);

    const snapshot = await new PrismaStoreRepository().getSnapshot();

    expect(snapshot.products[0]?.categories).toEqual(["Сімейні", "Для двох"]);
    expect(snapshot.products[0]?.primaryCategory).toBe("Сімейні");
    expect(snapshot.categories.map((category) => category.name)).toEqual([
      "Сімейні",
    ]);
    expect(snapshot.settings.storeName).toBe("Nastolochka");
    expect(snapshot.deliveryOptions[0]?.price).toBe(90);
    expect(snapshot.promotions[0]?.code).toBe("NASTO10");
    expect(snapshot).not.toHaveProperty("orders");
    expect(prismaMock.customerOrder.findMany).not.toHaveBeenCalled();
    expect(prismaMock.customerOrderItem.groupBy).toHaveBeenCalledWith({
      by: ["productId"],
      _sum: { quantity: true },
    });
    expect(prismaMock.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { isPublished: true } }),
    );
  });

  it("orders the public catalog by ordered quantity with an id tie-breaker", async () => {
    prismaMock.product.findMany.mockResolvedValue([
      {
        id: 1,
        name: "Перша",
        categories: [],
        price: 100,
        oldPrice: null,
        subtitle: "Опис",
        color: "#d7ded1",
        ink: "#284f45",
        art: "forest",
        minPlayers: 2,
        maxPlayers: 4,
        duration: "30",
        age: "8+",
        badge: null,
      },
      {
        id: 2,
        name: "Друга",
        categories: [],
        price: 200,
        oldPrice: null,
        subtitle: "Опис",
        color: "#d7ded1",
        ink: "#284f45",
        art: "forest",
        minPlayers: 2,
        maxPlayers: 4,
        duration: "30",
        age: "8+",
        badge: null,
      },
      {
        id: 3,
        name: "Третя",
        categories: [],
        price: 300,
        oldPrice: null,
        subtitle: "Опис",
        color: "#d7ded1",
        ink: "#284f45",
        art: "forest",
        minPlayers: 2,
        maxPlayers: 4,
        duration: "30",
        age: "8+",
        badge: null,
      },
    ]);
    prismaMock.category.findMany.mockResolvedValue([]);
    prismaMock.storeSettings.findUnique.mockResolvedValue({
      storeName: "Nastolochka",
      slogan: "Місце гри",
      contactEmail: "hello@example.com",
      coverImprint: "woodland",
      sampleProductDescription: "Опис магазину",
    });
    prismaMock.deliveryOption.findMany.mockResolvedValue([]);
    prismaMock.promotion.findMany.mockResolvedValue([]);
    prismaMock.customerOrderItem.groupBy.mockResolvedValue([
      { productId: 2, _sum: { quantity: 4 } },
      { productId: 1, _sum: { quantity: 3 } },
      { productId: 3, _sum: { quantity: 3 } },
    ]);

    const snapshot = await new PrismaStoreRepository().getSnapshot();

    expect(snapshot.products.map((product) => product.id)).toEqual([2, 1, 3]);
  });

  it("returns published and unpublished products to the admin", async () => {
    prismaMock.product.findMany.mockResolvedValue([
      {
        id: 14,
        name: "Опублікована гра",
        categories: [],
        price: 1090,
        subtitle: "Опис",
        oldPrice: null,
        color: "#d7ded1",
        ink: "#284f45",
        art: "forest",
        minPlayers: 2,
        maxPlayers: 4,
        duration: "30",
        age: "8+",
        badge: "Хіт",
        isPublished: true,
      },
      {
        id: 15,
        name: "Чернетка",
        categories: [{ category: { name: "Сімейні" }, isPrimary: true }],
        price: 990,
        subtitle: "Опис",
        oldPrice: null,
        color: "#d7ded1",
        ink: "#284f45",
        art: "forest",
        minPlayers: 2,
        maxPlayers: 4,
        duration: "30",
        age: "8+",
        badge: null,
        isPublished: false,
      },
    ]);

    const products = await new PrismaStoreRepository().getAdminProducts();

    expect(products.map((product) => product.isPublished)).toEqual([
      true,
      false,
    ]);
    expect(products[1]).toMatchObject({
      name: "Чернетка",
      subtitle: "Опис",
      categories: ["Сімейні"],
      primaryCategory: "Сімейні",
      price: 990,
      minPlayers: 2,
      maxPlayers: 4,
      duration: "30",
      age: "8+",
      isPublished: false,
    });
  });

  it("saves product category assignments atomically", async () => {
    prismaMock.category.findMany.mockResolvedValue([
      { id: 1, name: "Сімейні" },
      { id: 2, name: "Для двох" },
    ]);
    prismaMock.product.upsert.mockResolvedValue({
      id: 15,
      name: "Нова гра",
      subtitle: "Опис",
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
    });

    const saved = await new PrismaStoreRepository().saveProduct({
      id: 15,
      name: "Нова гра",
      subtitle: "Опис",
      categories: ["Сімейні", "Для двох"],
      primaryCategory: "Для двох",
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
      isPublished: true,
    });

    expect(saved).toMatchObject({
      subtitle: "Опис",
      oldPrice: 1200,
      minPlayers: 2,
      maxPlayers: 4,
      duration: "30",
      age: "8+",
      badge: "Новинка",
    });
    expect(saved.categories).toEqual(["Сімейні", "Для двох"]);
    expect(saved.primaryCategory).toBe("Для двох");
    expect(prismaMock.$transaction).toHaveBeenCalledOnce();
    expect(prismaMock.productCategory.deleteMany).toHaveBeenCalledWith({
      where: { productId: 15 },
    });
    expect(prismaMock.productCategory.createMany).toHaveBeenCalledWith({
      data: [
        { productId: 15, categoryId: 1, isPrimary: false },
        { productId: 15, categoryId: 2, isPrimary: true },
      ],
    });
    expect(prismaMock.product.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: expect.objectContaining({ isPublished: true }),
        create: expect.objectContaining({ isPublished: true }),
      }),
    );
  });

  it("updates publication for all selected products atomically", async () => {
    prismaMock.product.updateMany.mockResolvedValue({ count: 2 });

    await new PrismaStoreRepository().updateProductPublication(
      [1, 2],
      true,
    );

    expect(prismaMock.$transaction).toHaveBeenCalledOnce();
    expect(prismaMock.product.updateMany).toHaveBeenCalledWith({
      where: { id: { in: [1, 2] } },
      data: { isPublished: true },
    });
  });

  it("rolls back publication changes when any selected product is missing", async () => {
    prismaMock.product.updateMany.mockResolvedValue({ count: 1 });

    await expect(
      new PrismaStoreRepository().updateProductPublication([1, 2], true),
    ).rejects.toThrow("Не всі вибрані товари знайдено");
    expect(prismaMock.$transaction).toHaveBeenCalledOnce();
  });

  it("creates bulk-saved products as unpublished", async () => {
    prismaMock.category.findMany.mockResolvedValue([]);
    prismaMock.product.upsert.mockResolvedValue({
      id: 15,
      name: "Нова гра",
      subtitle: "Опис",
      price: 990,
      oldPrice: null,
      color: "#d7ded1",
      ink: "#284f45",
      art: "forest",
      minPlayers: 2,
      maxPlayers: 4,
      duration: "30",
      age: "8+",
      badge: null,
    });
    prismaMock.product.findMany.mockResolvedValue([]);
    prismaMock.storeSettings.findUnique.mockResolvedValue({
      storeName: "Nastolochka",
      slogan: "Місце гри",
      contactEmail: "hello@example.com",
      coverImprint: "woodland",
      sampleProductDescription: "Опис магазину",
    });
    prismaMock.deliveryOption.findMany.mockResolvedValue([]);
    prismaMock.promotion.findMany.mockResolvedValue([]);

    await new PrismaStoreRepository().saveProducts([
      {
        id: 15,
        name: "Нова гра",
        subtitle: "Опис",
        categories: [],
        primaryCategory: null,
        price: 990,
        color: "#d7ded1",
        ink: "#284f45",
        art: "forest",
        minPlayers: 2,
        maxPlayers: 4,
        duration: "30",
        age: "8+",
      },
    ]);

    expect(prismaMock.product.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ isPublished: false }),
      }),
    );
  });

  it("saves a categoryless product without a primary category", async () => {
    prismaMock.category.findMany.mockResolvedValue([]);
    prismaMock.product.upsert.mockResolvedValue({
      id: 15,
      name: "Нова гра",
      subtitle: "Додайте опис цієї гри.",
      price: 990,
      oldPrice: null,
      color: "#d7ded1",
      ink: "#284f45",
      art: "forest",
      minPlayers: 2,
      maxPlayers: 4,
      duration: "30",
      age: "8+",
      badge: null,
    });

    const saved = await new PrismaStoreRepository().saveProduct({
      id: 15,
      name: "Нова гра",
      subtitle: "Додайте опис цієї гри.",
      categories: [],
      primaryCategory: null,
      price: 990,
      oldPrice: undefined,
      color: "#d7ded1",
      ink: "#284f45",
      art: "forest",
      minPlayers: 2,
      maxPlayers: 4,
      duration: "30",
      age: "8+",
      badge: undefined,
      isPublished: false,
    });

    expect(saved.categories).toEqual([]);
    expect(saved.primaryCategory).toBeNull();
    expect(prismaMock.productCategory.createMany).not.toHaveBeenCalled();
    expect(prismaMock.product.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ isPublished: false }),
        update: expect.objectContaining({ isPublished: false }),
      }),
    );
  });

  it("rejects unknown categories before writing a product", async () => {
    prismaMock.category.findMany.mockResolvedValue([]);

    await expect(
      new PrismaStoreRepository().saveProduct({
        id: 15,
        name: "Нова гра",
        subtitle: "Додайте опис цієї гри.",
        categories: ["Невідома"],
        primaryCategory: "Невідома",
        price: 990,
        oldPrice: undefined,
        color: "#d7ded1",
        ink: "#284f45",
        art: "forest",
        minPlayers: 2,
        maxPlayers: 4,
        duration: "30",
        age: "8+",
        badge: undefined,
        isPublished: false,
      }),
    ).rejects.toThrow('Категорію "Невідома" не знайдено.');
    expect(prismaMock.$transaction).toHaveBeenCalledOnce();
    expect(prismaMock.product.upsert).not.toHaveBeenCalled();
  });

  it("loads disabled checkout configuration for admin management", async () => {
    prismaMock.deliveryOption.findMany.mockResolvedValue([
      {
        id: "pickup",
        label: "Самовивіз",
        note: "Безкоштовно",
        price: 0,
        freeFrom: null,
        enabled: false,
      },
    ]);
    prismaMock.promotion.findMany.mockResolvedValue([
      { code: "OLD10", discountPercent: 10, enabled: false },
    ]);

    const configuration =
      await new PrismaStoreRepository().getCheckoutConfiguration();

    expect(configuration.deliveryOptions[0]?.enabled).toBe(false);
    expect(configuration.promotions[0]?.code).toBe("OLD10");
  });

  it("persists a delivery option", async () => {
    const option = {
      id: "post" as const,
      label: "Пошта",
      note: "Тариф",
      price: 120,
      freeFrom: 4000,
      enabled: true,
    };
    prismaMock.deliveryOption.upsert.mockResolvedValue(option);

    await new PrismaStoreRepository().saveDeliveryOption(option);

    expect(prismaMock.deliveryOption.upsert).toHaveBeenCalledWith({
      where: { id: "post" },
      update: {
        label: "Пошта",
        note: "Тариф",
        price: 120,
        freeFrom: 4000,
        enabled: true,
      },
      create: {
        id: "post",
        label: "Пошта",
        note: "Тариф",
        price: 120,
        freeFrom: 4000,
        enabled: true,
      },
    });
  });

  it("creates a promotion with a normalized code", async () => {
    prismaMock.promotion.create.mockResolvedValue({
      code: "NEW10",
      discountPercent: 10,
      enabled: true,
    });

    await new PrismaStoreRepository().savePromotion({
      code: "new10",
      discountPercent: 10,
      enabled: true,
    });

    expect(prismaMock.promotion.create).toHaveBeenCalledWith({
      data: {
        code: "NEW10",
        discountPercent: 10,
        enabled: true,
      },
    });
  });

  it("updates a promotion while preserving its original key", async () => {
    prismaMock.promotion.findUnique.mockResolvedValue({
      code: "OLD10",
      discountPercent: 10,
      enabled: true,
    });
    prismaMock.promotion.update.mockResolvedValue({
      code: "NEW10",
      discountPercent: 15,
      enabled: false,
    });

    await new PrismaStoreRepository().savePromotion(
      { code: "NEW10", discountPercent: 15, enabled: false },
      "OLD10",
    );

    expect(prismaMock.promotion.update).toHaveBeenCalledWith({
      where: { code: "OLD10" },
      data: {
        code: "NEW10",
        discountPercent: 15,
        enabled: false,
      },
    });
  });

  it("deletes an existing promotion", async () => {
    prismaMock.promotion.findUnique.mockResolvedValue({
      code: "OLD10",
      discountPercent: 10,
      enabled: false,
    });

    await new PrismaStoreRepository().deletePromotion("OLD10");

    expect(prismaMock.promotion.delete).toHaveBeenCalledWith({
      where: { code: "OLD10" },
    });
  });

  it("rejects deleting a category with linked products", async () => {
    prismaMock.category.findUnique.mockResolvedValue({
      id: 1,
      name: "Сімейні",
      _count: { productCategories: 3 },
    });

    await expect(
      new PrismaStoreRepository().deleteCategory("Сімейні"),
    ).rejects.toThrow("Неможливо видалити категорію");
    expect(prismaMock.category.findUnique).toHaveBeenCalledWith({
      where: { name: "Сімейні" },
      include: { _count: { select: { productCategories: true } } },
    });
    expect(prismaMock.category.delete).not.toHaveBeenCalled();
  });

  it("deletes an unused category", async () => {
    prismaMock.category.findUnique.mockResolvedValue({
      id: 1,
      name: "Сімейні",
      _count: { productCategories: 0 },
    });

    await new PrismaStoreRepository().deleteCategory("Сімейні");

    expect(prismaMock.category.delete).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });

  it("renames a category without changing its product assignments", async () => {
    prismaMock.category.findUnique.mockResolvedValue({
      id: 1,
      name: "Сімейні",
    });
    prismaMock.category.update.mockResolvedValue({
      id: 1,
      name: "Для родини",
      icon: "home",
      detail: "Час разом",
      color: "#d7ded1",
    });

    await new PrismaStoreRepository().saveCategory(
      {
        name: "Для родини",
        icon: "home",
        detail: "Час разом",
        color: "#d7ded1",
      },
      "Сімейні",
    );

    expect(prismaMock.category.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: {
        name: "Для родини",
        icon: "home",
        detail: "Час разом",
        color: "#d7ded1",
      },
    });
    expect(prismaMock.productCategory.deleteMany).not.toHaveBeenCalled();
  });
});
