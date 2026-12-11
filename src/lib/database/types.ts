import type { AdminProduct } from "@admin/types";
import type { Category, Game } from "@catalog/types";
import type {
  CheckoutConfiguration,
  DeliveryOption,
  Promotion,
  StoreSettings,
} from "@store/types";
import type { StoreLoadStatus } from "./store-load-state";

export type StoreSnapshot = {
  products: Game[];
  categories: Category[];
  settings: StoreSettings;
  deliveryOptions: DeliveryOption[];
  promotions: Promotion[];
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
  getAdminProducts(): Promise<AdminProduct[]>;
  getCheckoutConfiguration(): Promise<CheckoutConfiguration>;
  saveProducts(products: Game[]): Promise<Game[]>;
  saveProduct(product: AdminProduct): Promise<Game>;
  updateProductPublication(
    ids: number[],
    isPublished: boolean,
  ): Promise<void>;
  deleteProduct(id: number): Promise<void>;
  saveCategory(category: Category, originalName?: string): Promise<Category>;
  deleteCategory(name: string): Promise<void>;
  saveSettings(settings: StoreSettings): Promise<StoreSettings>;
  saveDeliveryOption(option: DeliveryOption): Promise<DeliveryOption>;
  savePromotion(promotion: Promotion, originalCode?: string): Promise<Promotion>;
  deletePromotion(code: string): Promise<void>;
}

export interface StoreRepository {
  getSnapshot(): Promise<StoreSnapshot>;
  getAdminProducts(): Promise<AdminProduct[]>;
  getCheckoutConfiguration(): Promise<CheckoutConfiguration>;
  saveProducts(products: Game[]): Promise<Game[]>;
  saveSettings(settings: StoreSettings): Promise<StoreSettings>;
  saveProduct(product: AdminProduct): Promise<Game>;
  updateProductPublication(
    ids: number[],
    isPublished: boolean,
  ): Promise<void>;
  deleteProduct(id: number): Promise<void>;
  saveCategory(category: Category, originalName?: string): Promise<Category>;
  deleteCategory(name: string): Promise<void>;
  saveDeliveryOption(option: DeliveryOption): Promise<DeliveryOption>;
  savePromotion(promotion: Promotion, originalCode?: string): Promise<Promotion>;
  deletePromotion(code: string): Promise<void>;
}

export type SaveProductsRequest = {
  products: Game[];
};

export type SaveProductRequest = {
  product: AdminProduct;
};

export type UpdateProductPublicationRequest = {
  ids: number[];
  isPublished: boolean;
};

export type SaveCategoryRequest = {
  category: Category;
  originalName?: string;
};

export type SaveSettingsRequest = {
  settings: StoreSettings;
};

export type SaveDeliveryOptionRequest = {
  deliveryOption: DeliveryOption;
};

export type SavePromotionRequest = {
  promotion: Promotion;
  originalCode?: string;
};

