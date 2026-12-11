import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { CartView } from "./cart-view";

const game = {
  id: 1,
  name: "Каскадія",
  subtitle: "Маленькі рішення.",
  categories: ["Сімейні"],
  primaryCategory: "Сімейні",
  price: 1890,
  oldPrice: 2100,
  color: "#d7ded1",
  ink: "#284f45",
  art: "forest" as const,
  minPlayers: 1,
  maxPlayers: 4,
  duration: "30–45",
  age: "10+",
};

const meta = {
  title: "Cart/CartView",
  component: CartView,
  args: {
    games: [game],
    coverImprint: "woodland",
    deliveryOptions: [
      {
        id: "post",
        label: "Нова пошта",
        note: "90 ₴",
        price: 90,
        freeFrom: 3000,
        enabled: true,
      },
      {
        id: "pickup",
        label: "Самовивіз",
        note: "Безкоштовно",
        price: 0,
        enabled: true,
      },
    ],
    promotions: [
      { code: "NASTO10", discountPercent: 10, enabled: true },
    ],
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

export const UsesConfiguredPromotion: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Промокод"), "NASTO10");
    await userEvent.click(canvas.getByRole("button", { name: "Додати" }));
    await expect(
      canvas.getByText("Знижку 10% застосовано"),
    ).toBeInTheDocument();
  },
};

export const SelectsFirstEnabledDeliveryOption: Story = {
  args: {
    deliveryOptions: [
      {
        id: "pickup",
        label: "Самовивіз",
        note: "Безкоштовно",
        price: 0,
        enabled: true,
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("radio", { name: /Самовивіз/ }),
    ).toBeChecked();
  },
};
