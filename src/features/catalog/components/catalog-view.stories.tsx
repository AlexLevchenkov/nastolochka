import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { CatalogView } from "./catalog-view";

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
