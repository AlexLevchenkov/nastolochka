import "server-only";

import type { AdminProduct, DemoOrder } from "@admin/types";
import type { Category, Game } from "@catalog/types";
import type { StoreSettings } from "@demo/mock-db";
import { prisma } from "@prisma-lib/client";
import type { StoreRepository, StoreSnapshot } from "./types";

const categoryIcons = ["grid", "home", "crown", "users", "heart", "sun"] as const;

function isCategoryIcon(value: string): value is Category["icon"] {
  return categoryIcons.includes(value as Category["icon"]);
}

function isGameArt(value: string): value is Game["art"] {
  return ["bird", "desert", "moon", "forest"].includes(value);
}

export class PrismaStoreRepository implements StoreRepository {
  async getSnapshot(): Promise<StoreSnapshot> {
    const [products, categories, orders, settings] = await Promise.all([
      prisma.product.findMany({
        include: { category: true },
        orderBy: { id: "asc" },
      }),
      prisma.category.findMany({ orderBy: { id: "asc" } }),
      prisma.customerOrder.findMany({
        include: { items: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.storeSettings.findUnique({ where: { id: 1 } }),
    ]);

    if (!settings) {
      throw new Error("Store settings are missing in the database.");
    }

    return {
      products: products.map((product) => ({
        id: product.id,
        name: product.name,
        subtitle: product.subtitle,
        category: product.category.name,
        price: product.price,
        oldPrice: product.oldPrice ?? undefined,
        color: product.color,
        ink: product.ink,
        art: isGameArt(product.art) ? product.art : "forest",
        players: product.players,
        duration: product.duration,
        age: product.age,
        badge: product.badge ?? undefined,
      })),
      categories: categories.map((category) => ({
        name: category.name,
        icon: isCategoryIcon(category.icon) ? category.icon : "grid",
        detail: category.detail,
        color: category.color,
      })),
      orders: orders.map((order): DemoOrder => ({
        id: order.number,
        customer: order.customerName,
        city: order.city,
        product: order.items[0]?.productId ?? 0,
        quantity:
          order.items.reduce((sum, item) => sum + item.quantity, 0),
        status: order.status as DemoOrder["status"],
        day: 0,
      })),
      settings: {
        storeName: settings.storeName,
        slogan: settings.slogan,
        contactEmail: settings.contactEmail,
        coverImprint: settings.coverImprint,
        sampleProductDescription: settings.sampleProductDescription,
      },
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

  async saveProduct(product: AdminProduct): Promise<Game> {
    const category = await prisma.category.findUnique({
      where: { name: product.category },
    });
    if (!category) {
      throw new Error(`Category "${product.category}" does not exist.`);
    }

    const saved = await prisma.product.upsert({
      where: { id: product.id },
      update: {
        name: product.name,
        categoryId: category.id,
        price: product.price,
        color: product.color,
        ink: product.ink,
        badge: product.badge,
      },
      create: {
        id: product.id,
        name: product.name,
        subtitle: "Додайте опис цієї гри.",
        categoryId: category.id,
        price: product.price,
        color: product.color,
        ink: product.ink,
        art: "forest",
        players: "2–4",
        duration: "30",
        age: "8+",
        badge: product.badge,
      },
    });

    return {
      id: saved.id,
      name: saved.name,
      subtitle: saved.subtitle,
      category: product.category,
      price: saved.price,
      oldPrice: saved.oldPrice ?? undefined,
      color: saved.color,
      ink: saved.ink,
      art: isGameArt(saved.art) ? saved.art : "forest",
      players: saved.players,
      duration: saved.duration,
      age: saved.age,
      badge: saved.badge ?? undefined,
    };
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
      include: { _count: { select: { products: true } } },
    });
    if (!category) {
      throw new Error(`Категорію "${name}" не знайдено.`);
    }
    if (category._count.products > 0) {
      throw new Error(
        `Неможливо видалити категорію "${name}": спочатку перемістіть або видаліть її товари.`,
      );
    }
    await prisma.category.delete({ where: { id: category.id } });
  }

  private async upsertProduct(product: Game) {
    let category = await prisma.category.findUnique({
      where: { name: product.category },
    });
    if (!category) {
      category = await prisma.category.create({
        data: {
          name: product.category,
          icon: "grid",
          detail: "Ігри цієї категорії",
          color: product.color,
        },
      });
    }

    return prisma.product.upsert({
      where: { id: product.id },
      update: {
        name: product.name,
        subtitle: product.subtitle,
        categoryId: category.id,
        price: product.price,
        oldPrice: product.oldPrice,
        color: product.color,
        ink: product.ink,
        art: product.art,
        players: product.players,
        duration: product.duration,
        age: product.age,
        badge: product.badge,
      },
      create: {
        id: product.id,
        name: product.name,
        subtitle: product.subtitle,
        categoryId: category.id,
        price: product.price,
        oldPrice: product.oldPrice,
        color: product.color,
        ink: product.ink,
        art: product.art,
        players: product.players,
        duration: product.duration,
        age: product.age,
        badge: product.badge,
      },
    });
  }
}
