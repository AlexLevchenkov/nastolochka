import type { AdminProduct } from "@/features/admin/types";
import type { Category, Game } from "@/features/catalog/types";
import type { StoreSettings } from "@/lib/demo/mock-db";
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
};
