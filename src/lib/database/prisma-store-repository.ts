import "server-only";

import type { Prisma } from "@prisma/client";
import type { AdminProduct } from "@admin/types";
import type { Category, Game } from "@catalog/types";
import type {
  CheckoutConfiguration,
  DeliveryMethod,
  DeliveryOption,
  Promotion,
  StoreSettings,
} from "@store/types";
import { newProductDefaults } from "@store/static-data";
import { prisma } from "@prisma-lib/client";
import {
  StoreEntityNotFoundError,
  StoreInvalidInputError,
} from "./store-errors";
import type { StoreRepository, StoreSnapshot } from "./types";

const categoryIcons = ["grid", "home", "crown", "users", "heart", "sun"] as const;

function isCategoryIcon(value: string): value is Category["icon"] {
  return categoryIcons.includes(value as Category["icon"]);
}

function isGameArt(value: string): value is Game["art"] {
  return ["bird", "desert", "moon", "forest"].includes(value);
}

function isDeliveryMethod(value: string): value is DeliveryMethod {
  return value === "post" || value === "pickup";
}

function mapDeliveryOption(option: {
  id: string;
  label: string;
  note: string;
  price: number;
  freeFrom: number | null;
  enabled: boolean;
}): DeliveryOption {
  if (!isDeliveryMethod(option.id)) {
    throw new Error(`Unknown delivery method "${option.id}".`);
  }
  return {
    id: option.id,
    label: option.label,
    note: option.note,
    price: option.price,
    freeFrom: option.freeFrom ?? undefined,
    enabled: option.enabled,
  };
}

function mapPromotion(promotion: {
  code: string;
  discountPercent: number;
  enabled: boolean;
}): Promotion {
  return {
    code: promotion.code,
    discountPercent: promotion.discountPercent,
    enabled: promotion.enabled,
  };
}

export class PrismaStoreRepository implements StoreRepository {
  async getSnapshot(): Promise<StoreSnapshot> {
    const [
      products,
      categories,
      settings,
      deliveryOptions,
      promotions,
      orderedUnits,
    ] = await Promise.all([
      prisma.product.findMany({
        where: { isPublished: true },
        include: {
          categories: {
            include: { category: true },
            orderBy: { categoryId: "asc" },
          },
        },
        orderBy: { id: "asc" },
      }),
      prisma.category.findMany({ orderBy: { id: "asc" } }),
      prisma.storeSettings.findUnique({ where: { id: 1 } }),
      prisma.deliveryOption.findMany({
        where: { enabled: true },
        orderBy: { id: "asc" },
      }),
      prisma.promotion.findMany({
        where: { enabled: true },
        orderBy: { code: "asc" },
      }),
      prisma.customerOrderItem.groupBy({
        by: ["productId"],
        _sum: { quantity: true },
      }),
    ]);

    if (!settings) {
      throw new Error("Store settings are missing in the database.");
    }

    const orderedUnitsByProduct = new Map(
      orderedUnits.map(({ productId, _sum }) => [
        productId,
        _sum.quantity ?? 0,
      ]),
    );
    const mappedProducts = products.map((product) => ({
      id: product.id,
      name: product.name,
      subtitle: product.subtitle,
      categories: product.categories.map((assignment) => assignment.category.name),
      primaryCategory:
        product.categories.find((assignment) => assignment.isPrimary)?.category
          .name ?? null,
      price: product.price,
      oldPrice: product.oldPrice ?? undefined,
      color: product.color,
      ink: product.ink,
      art: isGameArt(product.art) ? product.art : "forest",
      minPlayers: product.minPlayers,
      maxPlayers: product.maxPlayers,
      duration: product.duration,
      age: product.age,
      badge: product.badge ?? undefined,
    }));

    return {
      products: mappedProducts.sort(
        (first, second) =>
          (orderedUnitsByProduct.get(second.id) ?? 0) -
            (orderedUnitsByProduct.get(first.id) ?? 0) ||
          first.id - second.id,
      ),
      categories: categories.map((category) => ({
        name: category.name,
        icon: isCategoryIcon(category.icon) ? category.icon : "grid",
        detail: category.detail,
        color: category.color,
      })),
      settings: {
        storeName: settings.storeName,
        slogan: settings.slogan,
        contactEmail: settings.contactEmail,
        coverImprint: settings.coverImprint,
        sampleProductDescription: settings.sampleProductDescription,
      },
      deliveryOptions: deliveryOptions.map(mapDeliveryOption),
      promotions: promotions.map(mapPromotion),
    };
  }

  async getAdminProducts(): Promise<AdminProduct[]> {
    const products = await prisma.product.findMany({
      include: {
        categories: {
          include: { category: true },
          orderBy: { categoryId: "asc" },
        },
      },
      orderBy: { id: "asc" },
    });

    return products.map((product) => ({
      id: product.id,
      name: product.name,
      categories: product.categories.map((assignment) => assignment.category.name),
      primaryCategory:
        product.categories.find((assignment) => assignment.isPrimary)?.category
          .name ?? null,
      price: product.price,
      subtitle: product.subtitle,
      oldPrice: product.oldPrice ?? undefined,
      color: product.color,
      ink: product.ink,
      art: isGameArt(product.art) ? product.art : "forest",
      minPlayers: product.minPlayers,
      maxPlayers: product.maxPlayers,
      duration: product.duration,
      age: product.age,
      badge: product.badge ?? undefined,
      isPublished: product.isPublished,
    }));
  }

  async getCheckoutConfiguration(): Promise<CheckoutConfiguration> {
    const [deliveryOptions, promotions] = await Promise.all([
      prisma.deliveryOption.findMany({ orderBy: { id: "asc" } }),
      prisma.promotion.findMany({ orderBy: { code: "asc" } }),
    ]);
    return {
      deliveryOptions: deliveryOptions.map(mapDeliveryOption),
      promotions: promotions.map(mapPromotion),
    };
  }

  async saveProducts(products: Game[]): Promise<Game[]> {
    for (const product of products) {
      await this.upsertProduct(product);
    }
    return this.getSnapshot().then((snapshot) => snapshot.products);
  }

  async saveSettings(settings: StoreSettings): Promise<StoreSettings> {
    const saved = await prisma.storeSettings.upsert({
      where: { id: 1 },
      update: settings,
      create: { id: 1, ...settings },
    });
    return {
      storeName: saved.storeName,
      slogan: saved.slogan,
      contactEmail: saved.contactEmail,
      coverImprint: saved.coverImprint,
      sampleProductDescription: saved.sampleProductDescription,
    };
  }

  async saveDeliveryOption(option: DeliveryOption): Promise<DeliveryOption> {
    const saved = await prisma.deliveryOption.upsert({
      where: { id: option.id },
      update: {
        label: option.label,
        note: option.note,
        price: option.price,
        freeFrom: option.freeFrom ?? null,
        enabled: option.enabled,
      },
      create: {
        id: option.id,
        label: option.label,
        note: option.note,
        price: option.price,
        freeFrom: option.freeFrom ?? null,
        enabled: option.enabled,
      },
    });
    return mapDeliveryOption(saved);
  }

  async savePromotion(
    promotion: Promotion,
    originalCode?: string,
  ): Promise<Promotion> {
    const code = promotion.code.trim().toUpperCase();
    const data = {
      code,
      discountPercent: promotion.discountPercent,
      enabled: promotion.enabled,
    };
    if (originalCode) {
      const existing = await prisma.promotion.findUnique({
        where: { code: originalCode },
      });
      if (!existing) {
        throw new StoreEntityNotFoundError(
          `Промокод "${originalCode}" не знайдено.`,
        );
      }
    }
    const saved = originalCode
      ? await prisma.promotion.update({
          where: { code: originalCode },
          data,
        })
      : await prisma.promotion.create({ data });
    return mapPromotion(saved);
  }

  async deletePromotion(code: string): Promise<void> {
    const existing = await prisma.promotion.findUnique({ where: { code } });
    if (!existing) {
      throw new StoreEntityNotFoundError(`Промокод "${code}" не знайдено.`);
    }
    await prisma.promotion.delete({ where: { code } });
  }

  async saveProduct(product: AdminProduct): Promise<Game> {
    const data = {
      name: product.name,
      subtitle: product.subtitle,
      price: product.price,
      oldPrice: product.oldPrice ?? null,
      color: product.color,
      ink: product.ink,
      art: product.art,
      minPlayers: product.minPlayers,
      maxPlayers: product.maxPlayers,
      duration: product.duration,
      age: product.age,
      badge: product.badge ?? null,
      isPublished: product.isPublished,
    };
    return this.persistProduct(
      { ...newProductDefaults, ...product },
      data,
      {
        id: product.id,
        ...data,
      },
    );
  }

  async updateProductPublication(
    ids: number[],
    isPublished: boolean,
  ): Promise<void> {
    await prisma.$transaction(async (transaction) => {
      const result = await transaction.product.updateMany({
        where: { id: { in: ids } },
        data: { isPublished },
      });
      if (result.count !== ids.length) {
        throw new StoreEntityNotFoundError(
          "Не всі вибрані товари знайдено; статус не змінено.",
        );
      }
    });
  }

  async deleteProduct(id: number): Promise<void> {
    await prisma.product.delete({ where: { id } });
  }

  async saveCategory(category: Category, originalName?: string): Promise<Category> {
    const existing = await prisma.category.findUnique({
      where: { name: originalName ?? category.name },
    });

    const saved = existing
      ? await prisma.category.update({
          where: { id: existing.id },
          data: {
            name: category.name,
            icon: category.icon,
            detail: category.detail,
            color: category.color,
          },
        })
      : await prisma.category.create({
          data: {
            name: category.name,
            icon: category.icon,
            detail: category.detail,
            color: category.color,
          },
        });

    return {
      name: saved.name,
      icon: isCategoryIcon(saved.icon) ? saved.icon : "grid",
      detail: saved.detail,
      color: saved.color,
    };
  }

  async deleteCategory(name: string): Promise<void> {
    const category = await prisma.category.findUnique({
      where: { name },
      include: { _count: { select: { productCategories: true } } },
    });
    if (!category) {
      throw new Error(`Категорію "${name}" не знайдено.`);
    }
    if (category._count.productCategories > 0) {
      throw new Error(
        `Неможливо видалити категорію "${name}": спочатку перемістіть або видаліть її товари.`,
      );
    }
    await prisma.category.delete({ where: { id: category.id } });
  }

  private async upsertProduct(product: Game) {
    return this.persistProduct(
      product,
      {
        name: product.name,
        subtitle: product.subtitle,
        price: product.price,
        oldPrice: product.oldPrice,
        color: product.color,
        ink: product.ink,
        art: product.art,
        minPlayers: product.minPlayers,
        maxPlayers: product.maxPlayers,
        duration: product.duration,
        age: product.age,
        badge: product.badge,
      },
      {
        id: product.id,
        name: product.name,
        subtitle: product.subtitle,
        price: product.price,
        oldPrice: product.oldPrice,
        color: product.color,
        ink: product.ink,
        art: product.art,
        minPlayers: product.minPlayers,
        maxPlayers: product.maxPlayers,
        duration: product.duration,
        age: product.age,
        badge: product.badge,
        isPublished: false,
      },
    );
  }

  private async resolveProductCategories(
    transaction: Prisma.TransactionClient,
    names: string[],
    primaryCategory: string | null,
  ) {
    if (
      new Set(names).size !== names.length ||
      (names.length === 0
        ? primaryCategory !== null
        : primaryCategory === null || !names.includes(primaryCategory))
    ) {
      throw new StoreInvalidInputError(
        "Оберіть одну основну категорію серед призначених товару.",
      );
    }

    if (names.length === 0) {
      return [];
    }

    const found = await transaction.category.findMany({
      where: { name: { in: names } },
    });
    const byName = new Map(found.map((category) => [category.name, category]));
    const missing = names.find((name) => !byName.has(name));
    if (missing) {
      throw new StoreInvalidInputError(`Категорію "${missing}" не знайдено.`);
    }

    return names.map((name) => {
      const category = byName.get(name);
      if (!category) {
        throw new StoreInvalidInputError(`Категорію "${name}" не знайдено.`);
      }
      return category;
    });
  }

  private async persistProduct(
    product: Game,
    update: Prisma.ProductUpdateInput,
    create: Prisma.ProductUncheckedCreateInput,
  ): Promise<Game> {
    const saved = await prisma.$transaction(async (transaction) => {
      const categories = await this.resolveProductCategories(
        transaction,
        product.categories,
        product.primaryCategory,
      );
      const savedProduct = await transaction.product.upsert({
        where: { id: product.id },
        update,
        create,
      });

      await transaction.productCategory.deleteMany({
        where: { productId: savedProduct.id },
      });
      if (categories.length > 0) {
        await transaction.productCategory.createMany({
          data: categories.map((category) => ({
            productId: savedProduct.id,
            categoryId: category.id,
            isPrimary: category.name === product.primaryCategory,
          })),
        });
      }

      return savedProduct;
    });

    return {
      id: saved.id,
      name: saved.name,
      subtitle: saved.subtitle,
      categories: product.categories,
      primaryCategory: product.primaryCategory,
      price: saved.price,
      oldPrice: saved.oldPrice ?? undefined,
      color: saved.color,
      ink: saved.ink,
      art: isGameArt(saved.art) ? saved.art : "forest",
      minPlayers: saved.minPlayers,
      maxPlayers: saved.maxPlayers,
      duration: saved.duration,
      age: saved.age,
      badge: saved.badge ?? undefined,
    };
  }
}
