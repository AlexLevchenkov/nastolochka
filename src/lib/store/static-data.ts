import type { Category, Game } from "@catalog/types";

export const allGamesCategory = {
  name: "Усі ігри",
  icon: "grid",
  detail: "Знайдіть свою гру",
  color: "#e4e4da",
} satisfies Category;

export const catalogSettings = {
  allCategoryName: allGamesCategory.name,
  minimumPrice: 500,
  maximumPrice: 3000,
  defaultMaximumPrice: 3000,
  priceStep: 50,
} as const;

export const adminDefaults = {
  allCategoriesLabel: "Усі категорії",
} as const;

export const newProductDefaults = {
  subtitle: "Додайте опис цієї гри.",
  price: 500,
  color: "#d7ded1",
  ink: "#284f45",
  art: "forest",
  players: "2–4",
  duration: "30",
  age: "8+",
} satisfies Omit<Game, "id" | "name" | "categories" | "primaryCategory">;
