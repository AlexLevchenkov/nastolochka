import { describe, expect, it } from "vitest";

import {
  isSaveCategoryRequest,
  isSaveProductRequest,
  isSaveProductsRequest,
  isSaveSettingsRequest,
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
  category: "Класика",
  price: 990,
  oldPrice: 1200,
  color: "#d7ded1",
  ink: "#284f45",
  art: "forest",
  players: "2–4",
  duration: "30",
  age: "8+",
  badge: "Новинка",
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
  });

  it("validates admin product requests", () => {
    expect(
      isSaveProductRequest({
        product: {
          id: 15,
          name: "Тестова гра",
          category: "Класика",
          price: 990,
          color: "#d7ded1",
          ink: "#284f45",
        },
      }),
    ).toBe(true);
    expect(isSaveProductRequest({ product: { id: "15" } })).toBe(false);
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
});
