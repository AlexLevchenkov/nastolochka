import type { AdminProduct } from "@admin/types";
import type { Category, Game } from "@catalog/types";
import type {
  CheckoutConfiguration,
  DeliveryOption,
  Promotion,
  StoreSettings,
} from "@store/types";
import type {
  DatabaseErrorResponse,
  StoreDatabase,
  StoreSnapshot,
} from "./types";

async function readJson<T>(response: Response): Promise<T> {
  const payload = await response.json() as T | DatabaseErrorResponse;
  if (!response.ok) {
    throw new Error(
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : "Database request failed.",
    );
  }
  return payload as T;
}

export const storeDatabase: StoreDatabase = {
  async getSnapshot(): Promise<StoreSnapshot> {
    return readJson<StoreSnapshot>(
      await fetch("/api/store", { cache: "no-store" }),
    );
  },

  async getAdminProducts(): Promise<AdminProduct[]> {
    const payload = await readJson<{ products: AdminProduct[] }>(
      await fetch("/api/admin/products", { cache: "no-store" }),
    );
    return payload.products;
  },

  async getCheckoutConfiguration(): Promise<CheckoutConfiguration> {
    return readJson<CheckoutConfiguration>(
      await fetch("/api/admin/checkout-config", { cache: "no-store" }),
    );
  },

  async saveProducts(products: Game[]): Promise<Game[]> {
    return readJson<Game[]>(
      await fetch("/api/store/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products }),
      }),
    );
  },

  async saveProduct(product: AdminProduct): Promise<Game> {
    return readJson<Game>(
      await fetch("/api/store/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product }),
      }),
    );
  },

  async updateProductPublication(
    ids: number[],
    isPublished: boolean,
  ): Promise<void> {
    await readJson<{ success: true }>(
      await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, isPublished }),
      }),
    );
  },

  async deleteProduct(id: number): Promise<void> {
    await readJson<{ success: true }>(
      await fetch(`/api/store/products/${id}`, { method: "DELETE" }),
    );
  },

  async saveCategory(category: Category, originalName?: string): Promise<Category> {
    return readJson<Category>(
      await fetch("/api/store/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, originalName }),
      }),
    );
  },

  async deleteCategory(name: string): Promise<void> {
    await readJson<{ success: true }>(
      await fetch(
        `/api/store/categories/${encodeURIComponent(name)}`,
        { method: "DELETE" },
      ),
    );
  },

  async saveSettings(settings: StoreSettings): Promise<StoreSettings> {
    return readJson<StoreSettings>(
      await fetch("/api/store/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      }),
    );
  },

  async saveDeliveryOption(
    deliveryOption: DeliveryOption,
  ): Promise<DeliveryOption> {
    return readJson<DeliveryOption>(
      await fetch("/api/store/delivery-options", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deliveryOption }),
      }),
    );
  },

  async savePromotion(
    promotion: Promotion,
    originalCode?: string,
  ): Promise<Promotion> {
    return readJson<Promotion>(
      await fetch("/api/store/promotions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ promotion, originalCode }),
      }),
    );
  },

  async deletePromotion(code: string): Promise<void> {
    await readJson<{ success: true }>(
      await fetch(`/api/store/promotions/${encodeURIComponent(code)}`, {
        method: "DELETE",
      }),
    );
  },
};
