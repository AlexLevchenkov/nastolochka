import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { fn } from "storybook/test";
import { OrderDetails } from "./orders-panel";

const meta = {
  title: "Admin/OrderDetails",
  component: OrderDetails,
  args: {
    onClose: fn(),
    onStatusChange: fn(),
  },
} satisfies Meta<typeof OrderDetails>;

export default meta;
type Story = StoryObj<typeof meta>;

export const PersistedOrder: Story = {
  args: {
    order: {
      id: "NS-ABC123",
      number: "NS-ABC123",
      databaseId: 1,
      customer: "Олена Коваленко",
      city: "Київ",
      phone: "+380671234567",
      email: "olena@example.com",
      deliveryMethod: "pickup",
      product: 1,
      quantity: 1,
      status: "Нове",
      day: 0,
      total: 1890,
      subtotal: 1890,
      discount: 0,
      shipping: 0,
      items: [{ productId: 1, name: "Каскадія", price: 1890, quantity: 1 }],
      game: {
        id: 1,
        name: "Каскадія",
        category: "Сімейні",
        price: 1890,
        color: "#d7ded1",
        ink: "#284f45",
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Олена Коваленко · Київ")).toBeInTheDocument();
    await expect(
      canvas.getByRole("combobox", { name: "Змінити статус замовлення" }),
    ).toBeInTheDocument();
  },
};
