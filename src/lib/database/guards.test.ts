import { describe, expect, it } from "vitest";

import {
  isSaveCategoryRequest,
  isSaveDeliveryOptionRequest,
  isSaveProductRequest,
  isSaveProductsRequest,
  isSavePromotionRequest,
  isSaveSettingsRequest,
  isUpdateProductPublicationRequest,
} from "./guards";

const validCategory = {
  name: "Класика",
  icon: "grid",
  detail: "Перевірені ігри",
  color: "#d7ded1",
};

const validProduct = {
  id: 15,
  name: "Тестова гра",
  subtitle: "Опис",
  categories: ["Класика", "Для двох"],
  primaryCategory: "Класика",
  price: 990,
  oldPrice: 1200,
  color: "#d7ded1",
  ink: "#284f45",
  art: "forest",
  minPlayers: 2,
  maxPlayers: 4,
  duration: "30",
  age: "8+",
  badge: "Новинка",
  isPublished: true,
};

describe("database request guards", () => {
  it("accepts a valid products payload", () => {
    expect(isSaveProductsRequest({ products: [validProduct] })).toBe(true);
  });

  it("rejects products with invalid ids or missing fields", () => {
    expect(
      isSaveProductsRequest({
        products: [{ ...validProduct, id: 1.5 }],
      }),
    ).toBe(false);
    expect(isSaveProductsRequest({ products: [{ name: "Без даних" }] })).toBe(
      false,
    );
    expect(
      isSaveProductsRequest({
        products: [
          { ...validProduct, categories: ["Класика", "Класика"] },
        ],
      }),
    ).toBe(false);
    expect(
      isSaveProductsRequest({
        products: [{ ...validProduct, primaryCategory: "Для дітей" }],
      }),
    ).toBe(false);
    expect(
      isSaveProductsRequest({
        products: [{ ...validProduct, primaryCategory: null }],
      }),
    ).toBe(false);
    expect(
      isSaveProductsRequest({
        products: [{ ...validProduct, categories: [], primaryCategory: null }],
      }),
    ).toBe(true);
  });

  it("validates admin product requests", () => {
    expect(
      isSaveProductRequest({
        product: { ...validProduct, isPublished: false },
      }),
    ).toBe(true);
    expect(
      isSaveProductRequest({
        product: {
          ...validProduct,
          categories: [],
          primaryCategory: null,
          minPlayers: 8,
          maxPlayers: 2,
          isPublished: false,
        },
      }),
    ).toBe(false);
    expect(isSaveProductRequest({ product: { id: "15" } })).toBe(false);
  });

  it("validates bulk publication selections", () => {
    expect(
      isUpdateProductPublicationRequest({
        ids: [1, 2],
        isPublished: true,
      }),
    ).toBe(true);
    expect(
      isUpdateProductPublicationRequest({
        ids: [1, 1],
        isPublished: true,
      }),
    ).toBe(false);
    expect(
      isUpdateProductPublicationRequest({
        ids: [],
        isPublished: false,
      }),
    ).toBe(false);
    expect(
      isUpdateProductPublicationRequest({
        ids: [1],
        isPublished: "true",
      }),
    ).toBe(false);
  });

  it("validates category names, icons and original names", () => {
    expect(
      isSaveCategoryRequest({
        category: validCategory,
        originalName: "Стара категорія",
      }),
    ).toBe(true);
    expect(
      isSaveCategoryRequest({
        category: { ...validCategory, icon: "unknown" },
      }),
    ).toBe(false);
  });

  it("validates store settings completely", () => {
    expect(
      isSaveSettingsRequest({
        settings: {
          storeName: "Nastolochka",
          slogan: "Місце гри",
          contactEmail: "hello@example.com",
          coverImprint: "woodland",
          sampleProductDescription: "Опис магазину",
        },
      }),
    ).toBe(true);
    expect(
      isSaveSettingsRequest({
        settings: { storeName: "Nastolochka" },
      }),
    ).toBe(false);
  });

  it("validates delivery option pricing", () => {
    expect(
      isSaveDeliveryOptionRequest({
        deliveryOption: {
          id: "post",
          label: "Нова пошта",
          note: "90 ₴",
          price: 90,
          freeFrom: 3000,
          enabled: true,
        },
      }),
    ).toBe(true);
    expect(
      isSaveDeliveryOptionRequest({
        deliveryOption: {
          id: "post",
          label: "Нова пошта",
          note: "90 ₴",
          price: -1,
          enabled: true,
        },
      }),
    ).toBe(false);
  });

  it("validates promotion codes and discount percentages", () => {
    expect(
      isSavePromotionRequest({
        promotion: {
          code: "nasto10",
          discountPercent: 10,
          enabled: true,
        },
        originalCode: "OLD10",
      }),
    ).toBe(true);
    expect(
      isSavePromotionRequest({
        promotion: {
          code: "TOO-MUCH",
          discountPercent: 101,
          enabled: true,
        },
      }),
    ).toBe(false);
  });
});
