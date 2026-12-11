import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type { Game } from "../types";
import { GameCard } from "./game-card";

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
  title: "Catalog/GameCard",
  component: GameCard,
  tags: ["autodocs"],
  args: {
    game,
    coverImprint: "woodland",
    onOpen: fn(),
    onAdd: fn(),
    liked: false,
    onToggleFavorite: fn(),
  },
} satisfies Meta<typeof GameCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Сімейні")).toBeInTheDocument();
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
    await expect(canvas.queryByText("Сімейні")).not.toBeInTheDocument();
  },
};

export const AddToCart: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Додати Каскадія у кошик" }),
    );
    await expect(args.onAdd).toHaveBeenCalledOnce();
  },
};

export const Favorited: Story = {
  args: { liked: true },
};
