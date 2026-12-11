import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, within } from "storybook/test";
import type { Game } from "../types";
import { ProductDetail } from "./product-detail";

const game: Game = {
  id: 1,
  name: "Каскадія",
  subtitle: "Маленькі рішення. Велика екосистема.",
  categories: ["Сімейні", "Для двох"],
  primaryCategory: "Сімейні",
  price: 1890,
  oldPrice: 2100,
  color: "#d7ded1",
  ink: "#284f45",
  art: "forest",
  minPlayers: 1,
  maxPlayers: 4,
  duration: "30–45",
  age: "10+",
  badge: "Хіт продажів",
};

const meta = {
  title: "Catalog/ProductDetail",
  component: ProductDetail,
  args: {
    game,
    coverImprint: "woodland",
    sampleProductDescription: "Опис гри.",
    deliveryLabel: "Нова пошта",
    onBack: fn(),
    onAdd: fn(),
  },
} satisfies Meta<typeof ProductDetail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ShowsPrimaryCategory: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText("Сімейні · Українською мовою"),
    ).toBeInTheDocument();
    await expect(canvas.queryByText("Для двох")).not.toBeInTheDocument();
  },
};

export const CategorylessProduct: Story = {
  args: {
    game: {
      ...game,
      categories: [],
      primaryCategory: null,
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Українською мовою")).toBeInTheDocument();
    await expect(canvas.queryByText("Сімейні")).not.toBeInTheDocument();
  },
};
