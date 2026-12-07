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
    players: "1–4",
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
    players: "3–8",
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
    players: false,
    maxPrice: 3000,
    sort: "popular",
    filtersOpen: false,
    likedIds: [],
    onChooseCategory: fn(),
    onSetCategory: fn(),
    onSetSale: fn(),
    onSetPlayers: fn(),
    onSetMaxPrice: fn(),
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
