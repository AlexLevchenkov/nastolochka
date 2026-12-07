import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { SettingsPanel } from "./settings-panel";

const meta = {
  title: "Admin/SettingsPanel",
  component: SettingsPanel,
  tags: ["autodocs"],
  args: {
    settings: {
      storeName: "Настолочка",
      slogan: "Місце, де починається гра.",
      contactEmail: "hello@example.com",
      coverImprint: "woodland",
      sampleProductDescription: "Опис гри за замовчуванням.",
    },
    checkoutConfiguration: {
      deliveryOptions: [
        {
          id: "post",
          label: "Нова пошта",
          note: "90 ₴ · безкоштовно від 3 000 ₴",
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
    },
    configurationLoading: false,
    onSubmit: fn(),
    onSaveDeliveryOption: fn(),
    onSavePromotion: fn(),
    onDeletePromotion: fn(),
  },
} satisfies Meta<typeof SettingsPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const StoreAndCheckoutSettings: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("heading", { name: "Способи доставки" }),
    ).toBeInTheDocument();
    await expect(canvas.getByDisplayValue("NASTO10")).toBeInTheDocument();
    await expect(
      canvas.getByLabelText("Напис на коробці гри"),
    ).toHaveValue("woodland");
  },
};

export const SavesPromotionSettings: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Зберегти" }));
    await expect(args.onSavePromotion).toHaveBeenCalledWith(
      { code: "NASTO10", discountPercent: 10, enabled: true },
      "NASTO10",
    );
  },
};
