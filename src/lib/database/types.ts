import type { AdminProduct, DemoOrder } from "@/features/admin/types";
import type { Category, Game } from "@/features/catalog/types";
import type { StoreSettings } from "@/lib/mock-db";

export type StoreSnapshot = {
  products: Game[];
  categories: Category[];
  orders: DemoOrder[];
  settings: StoreSettings;
};

export type StoreDatabaseSnapshot = StoreSnapshot & {
  refresh: () => Promise<void>;
};

export type DatabaseErrorResponse = {
  error: string;
};

export interface StoreRepository {
  getSnapshot(): Promise<StoreSnapshot>;
  saveProducts(products: Game[]): Promise<Game[]>;
  saveSettings(settings: StoreSettings): Promise<StoreSettings>;
  saveProduct(product: AdminProduct): Promise<Game>;
  deleteProduct(id: number): Promise<void>;
  saveCategory(category: Category, originalName?: string): Promise<Category>;
  deleteCategory(name: string): Promise<void>;
}
