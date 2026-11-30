import type { AdminProduct, DemoOrder } from "@/features/admin/types";
import type { Category, Game } from "@/features/catalog/types";
import type { StoreSettings } from "@/lib/demo/mock-db";
import type { StoreLoadStatus } from "./store-load-state";

export type StoreSnapshot = {
  products: Game[];
  categories: Category[];
  orders: DemoOrder[];
  settings: StoreSettings;
};

export type StoreDatabaseSnapshot = StoreSnapshot & {
  status: StoreLoadStatus;
  error: string | null;
  refresh: () => Promise<void>;
};

export type DatabaseErrorResponse = {
  error: string;
};

export interface StoreDatabase {
  getSnapshot(): Promise<StoreSnapshot>;
  saveProducts(products: Game[]): Promise<Game[]>;
  saveProduct(product: AdminProduct): Promise<Game>;
  deleteProduct(id: number): Promise<void>;
  saveCategory(category: Category, originalName?: string): Promise<Category>;
  deleteCategory(name: string): Promise<void>;
  saveSettings(settings: StoreSettings): Promise<StoreSettings>;
}

export interface StoreRepository {
  getSnapshot(): Promise<StoreSnapshot>;
  saveProducts(products: Game[]): Promise<Game[]>;
  saveSettings(settings: StoreSettings): Promise<StoreSettings>;
  saveProduct(product: AdminProduct): Promise<Game>;
  deleteProduct(id: number): Promise<void>;
  saveCategory(category: Category, originalName?: string): Promise<Category>;
  deleteCategory(name: string): Promise<void>;
}

export type SaveProductsRequest = {
  products: Game[];
};

export type SaveProductRequest = {
  product: AdminProduct;
};

export type SaveCategoryRequest = {
  category: Category;
  originalName?: string;
};

export type SaveSettingsRequest = {
  settings: StoreSettings;
};

