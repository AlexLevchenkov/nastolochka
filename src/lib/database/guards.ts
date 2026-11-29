import type { AdminProduct } from "@/features/admin/types";
import type { Category, Game } from "@/features/catalog/types";
import type { StoreSettings } from "@/lib/mock-db";
import type {
  SaveCategoryRequest,
  SaveProductRequest,
  SaveProductsRequest,
  SaveSettingsRequest,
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

export function isAdminProduct(value: unknown): value is AdminProduct {
  return (
    isObject(value) &&
    typeof value.id === "number" &&
    Number.isInteger(value.id) &&
    isString(value.name) &&
    isString(value.category) &&
    isFiniteNumber(value.price) &&
    isString(value.color) &&
    isString(value.ink) &&
    (value.badge === undefined || isString(value.badge))
  );
}

export function isGame(value: unknown): value is Game {
  return (
    isObject(value) &&
    typeof value.id === "number" &&
    Number.isInteger(value.id) &&
    isString(value.name) &&
    isString(value.subtitle) &&
    isString(value.category) &&
    isFiniteNumber(value.price) &&
    (value.oldPrice === undefined || isFiniteNumber(value.oldPrice)) &&
    isString(value.color) &&
    isString(value.ink) &&
    ["bird", "desert", "moon", "forest"].includes(String(value.art)) &&
    isString(value.players) &&
    isString(value.duration) &&
    isString(value.age) &&
    (value.badge === undefined || isString(value.badge))
  );
}

export function isCategory(value: unknown): value is Category {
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

export function isStoreSettings(value: unknown): value is StoreSettings {
  return (
    isObject(value) &&
    isString(value.storeName) &&
    isString(value.slogan) &&
    isString(value.contactEmail) &&
    isString(value.coverImprint) &&
    isString(value.sampleProductDescription)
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
