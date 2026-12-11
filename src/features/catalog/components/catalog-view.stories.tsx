import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type { Game } from "../types";
import { CatalogView } from "./catalog-view";

const games: Game[] = [
  {
    id: 1,
    name: "Каскадія",
    subtitle: "Маленькі рішення.",
    categories: ["Сімейні", "Для двох"],
    primaryCategory: "Сімейні",
    price: 1890,
    color: "#d7ded1",
    ink: "#284f45",
    art: "forest",
    minPlayers: 1,
    maxPlayers: 4,
    duration: "30–45",
    age: "10+",
  },
  {
    id: 2,
    name: "Діксіт",
    subtitle: "Одна картинка.",
    categories: ["Для двох"],
    primaryCategory: "Для двох",
    price: 1590,
    color: "#b5b1d5",
    ink: "#454064",
    art: "moon",
    minPlayers: 3,
    maxPlayers: 8,
    duration: "30",
    age: "8+",
  },
];

const meta = {
  title: "Catalog/CatalogView",
  component: CatalogView,
  args: {
    games: [],
    allGames: [],
    categories: [
      {
        name: "Стратегії",
        icon: "crown",
        detail: "Продумайте кожен хід",
        color: "#a9c2cf",
      },
    ],
    coverImprint: "woodland",
    view: "categories",
    category: "Усі ігри",
    sale: false,
    playerCount: null,
    playerCounts: [1, 2, 3, 4, 5, 6, 7, 8],
    minPrice: 0,
    maxPrice: 3000,
    priceCeiling: 5000,
    sort: "popular",
    filtersOpen: false,
    likedIds: [],
    onChooseCategory: fn(),
    onSetCategory: fn(),
    onSetSale: fn(),
    onSetPlayerCount: fn(),
    onSetPriceRange: fn(),
    onSetSort: fn(),
    onToggleFilters: fn(),
    onReset: fn(),
    onOpenGame: fn(),
    onAddGame: fn(),
    onToggleFavorite: fn(),
  },
} satisfies Meta<typeof CatalogView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CategoriesFromStore: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText("Стратегії").length).toBeGreaterThan(0);
    await expect(canvas.getByText("Усі ігри")).toBeInTheDocument();
  },
};

export const RecommendsDatabaseCategory: Story = {
  args: { view: "shop" },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const recommendation = canvas.getByRole("button", {
      name: "Ігри категорії →",
    });
    await expect(
      canvas.getByText("Почніть із категорії «Стратегії»."),
    ).toBeInTheDocument();
    await userEvent.click(recommendation);
    await expect(args.onChooseCategory).toHaveBeenCalledWith("Стратегії");
  },
};

export const SupportsNoDatabaseCategories: Story = {
  args: { view: "shop", categories: [] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText("Усі ігри").length).toBeGreaterThan(0);
    await expect(
      canvas.queryByRole("button", { name: "Ігри категорії →" }),
    ).not.toBeInTheDocument();
  },
};

export const CountsAllCategoryAssignments: Story = {
  args: {
    view: "shop",
    categories: [
      {
        name: "Сімейні",
        icon: "home",
        detail: "Час разом",
        color: "#d7ded1",
      },
      {
        name: "Для двох",
        icon: "heart",
        detail: "Тільки ви й ваша гра",
        color: "#b5b1d5",
      },
    ],
    allGames: games,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getAllByText("2", { exact: true }).length,
    ).toBeGreaterThanOrEqual(2);
    await expect(canvas.getByText("1", { exact: true })).toBeInTheDocument();
  },
};

export const SelectsSupportedPlayerCount: Story = {
  args: {
    view: "shop",
    allGames: games,
    games: [games[0]!],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("checkbox", { name: "Для 2 гравців" }),
    );
    await expect(args.onSetPlayerCount).toHaveBeenCalledWith(2);
  },
};

export const ExplainsPopularityOrdering: Story = {
  args: { view: "shop" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("option", { name: "За популярністю (замовлено)" }),
    ).toBeInTheDocument();
  },
};
