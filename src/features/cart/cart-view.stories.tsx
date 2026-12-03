import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { fn } from "storybook/test";
import { CartView } from "./cart-view";

const game = {
  id: 1,
  name: "Каскадія",
  subtitle: "Маленькі рішення.",
  category: "Сімейні",
  price: 1890,
  oldPrice: 2100,
  color: "#d7ded1",
  ink: "#284f45",
  art: "forest" as const,
  players: "1–4",
  duration: "30–45",
  age: "10+",
};

const meta = {
  title: "Cart/CartView",
  component: CartView,
  args: {
    games: [game],
    cart: { 1: 1 },
    update: fn(),
    clear: fn(),
    open: fn(),
    shop: fn(),
  },
} satisfies Meta<typeof CartView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CheckoutAvailable: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByText("Каскадія").length).toBeGreaterThan(0);
    await expect(
      canvas.getByRole("button", { name: "До оформлення" }),
    ).toBeInTheDocument();
  },
};
