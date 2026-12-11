import type { AdminProduct } from "@admin/types";
import type { Category, Game } from "@catalog/types";
import type {
  DeliveryOption,
  Promotion,
  StoreSettings,
} from "@store/types";
import type {
  SaveDeliveryOptionRequest,
  SaveCategoryRequest,
  SaveProductRequest,
  SaveProductsRequest,
  SavePromotionRequest,
  SaveSettingsRequest,
  UpdateProductPublicationRequest,
} from "./types";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isNonNegativeInteger(value: unknown): value is number {
  return isFiniteNumber(value) && Number.isInteger(value) && value >= 0;
}

function isPositiveInteger(value: unknown): value is number {
  return isFiniteNumber(value) && Number.isInteger(value) && value > 0;
}

function hasValidCategoryAssignments(
  categories: unknown,
  primaryCategory: unknown,
): boolean {
  if (
    !Array.isArray(categories) ||
    !categories.every(
      (category) => isString(category) && category.trim().length > 0,
    ) ||
    new Set(categories).size !== categories.length
  ) {
    return false;
  }

  return categories.length === 0
    ? primaryCategory === null
    : isString(primaryCategory) && categories.includes(primaryCategory);
}

function isAdminProduct(value: unknown): value is AdminProduct {
  return (
    isObject(value) &&
    typeof value.isPublished === "boolean" &&
    isGame(value)
  );
}

function isGame(value: unknown): value is Game {
  return (
    isObject(value) &&
    typeof value.id === "number" &&
    Number.isInteger(value.id) &&
    isString(value.name) &&
    isString(value.subtitle) &&
    hasValidCategoryAssignments(value.categories, value.primaryCategory) &&
    isPositiveInteger(value.price) &&
    (value.oldPrice === undefined || isPositiveInteger(value.oldPrice)) &&
    isString(value.color) &&
    isString(value.ink) &&
    ["bird", "desert", "moon", "forest"].includes(String(value.art)) &&
    isPositiveInteger(value.minPlayers) &&
    isPositiveInteger(value.maxPlayers) &&
    value.minPlayers <= value.maxPlayers &&
    isString(value.duration) &&
    isString(value.age) &&
    (value.badge === undefined || isString(value.badge))
  );
}

function isCategory(value: unknown): value is Category {
  return (
    isObject(value) &&
    isString(value.name) &&
    ["grid", "home", "crown", "users", "heart", "sun"].includes(
      String(value.icon),
    ) &&
    isString(value.detail) &&
    isString(value.color)
  );
}

function isStoreSettings(value: unknown): value is StoreSettings {
  return (
    isObject(value) &&
    isString(value.storeName) &&
    isString(value.slogan) &&
    isString(value.contactEmail) &&
    isString(value.coverImprint) &&
    isString(value.sampleProductDescription)
  );
}

function isDeliveryOption(value: unknown): value is DeliveryOption {
  return (
    isObject(value) &&
    (value.id === "post" || value.id === "pickup") &&
    isString(value.label) &&
    value.label.trim().length > 0 &&
    isString(value.note) &&
    isNonNegativeInteger(value.price) &&
    (value.freeFrom === undefined || isNonNegativeInteger(value.freeFrom)) &&
    typeof value.enabled === "boolean"
  );
}

function isPromotion(value: unknown): value is Promotion {
  return (
    isObject(value) &&
    isString(value.code) &&
    /^[a-z0-9_-]{2,32}$/i.test(value.code.trim()) &&
    isNonNegativeInteger(value.discountPercent) &&
    value.discountPercent > 0 &&
    value.discountPercent <= 100 &&
    typeof value.enabled === "boolean"
  );
}

export function isSaveProductsRequest(
  value: unknown,
): value is SaveProductsRequest {
  return (
    isObject(value) &&
    Array.isArray(value.products) &&
    value.products.every(isGame)
  );
}

export function isSaveProductRequest(
  value: unknown,
): value is SaveProductRequest {
  return isObject(value) && isAdminProduct(value.product);
}

export function isUpdateProductPublicationRequest(
  value: unknown,
): value is UpdateProductPublicationRequest {
  return (
    isObject(value) &&
    Array.isArray(value.ids) &&
    value.ids.length > 0 &&
    value.ids.every(isPositiveInteger) &&
    new Set(value.ids).size === value.ids.length &&
    typeof value.isPublished === "boolean"
  );
}

export function isSaveCategoryRequest(
  value: unknown,
): value is SaveCategoryRequest {
  return (
    isObject(value) &&
    isCategory(value.category) &&
    (value.originalName === undefined || isString(value.originalName))
  );
}

export function isSaveSettingsRequest(
  value: unknown,
): value is SaveSettingsRequest {
  return isObject(value) && isStoreSettings(value.settings);
}

export function isSaveDeliveryOptionRequest(
  value: unknown,
): value is SaveDeliveryOptionRequest {
  return isObject(value) && isDeliveryOption(value.deliveryOption);
}

export function isSavePromotionRequest(
  value: unknown,
): value is SavePromotionRequest {
  return (
    isObject(value) &&
    isPromotion(value.promotion) &&
    (value.originalCode === undefined ||
      (isString(value.originalCode) &&
        /^[A-Z0-9_-]{2,32}$/.test(value.originalCode)))
  );
}
