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

export interface DatabaseOperation<
  TResult,
  TParameters extends readonly unknown[] = readonly [],
> {
  execute(...parameters: TParameters): Promise<TResult>;
}

export interface ReadOperation<TResult> {
  execute(): Promise<TResult>;
}

export interface CreateOperation<TInput, TResult> {
  execute(input: TInput): Promise<TResult>;
}

export interface UpdateOperation<TInput, TResult> {
  execute(input: TInput): Promise<TResult>;
}

export interface DeleteOperation<TId> {
  execute(id: TId): Promise<void>;
}

export interface SaveCategoryOperation
  extends UpdateOperation<Category, Category> {
  execute(category: Category, originalName?: string): Promise<Category>;
}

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

export type DeleteSuccessResponse = {
  success: true;
};
