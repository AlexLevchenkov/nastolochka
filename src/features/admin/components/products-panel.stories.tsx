import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type { AdminProduct } from "../types";
import { ProductsPanel } from "./products-panel";

const product: AdminProduct = {
  id: 1,
  name: "Каскадія",
  categories: ["Сімейні", "Для двох"],
  primaryCategory: "Сімейні",
  price: 1890,
  color: "#d7ded1",
  ink: "#284f45",
  badge: "Хіт продажів",
};

const meta = {
  title: "Admin/ProductsPanel",
  component: ProductsPanel,
  args: {
    products: [product],
    categories: ["Сімейні", "Для двох", "Для дітей"],
    query: "",
    category: "Усі категорії",
    editing: product,
    onSetQuery: fn(),
    onSetCategory: fn(),
    onSetEditing: fn(),
    onSave: fn(),
    onDelete: fn(),
  },
} satisfies Meta<typeof ProductsPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AssignsMultipleCategories: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Категорія Для дітей" }));
    await expect(args.onSetEditing).toHaveBeenCalledWith({
      ...product,
      categories: ["Сімейні", "Для двох", "Для дітей"],
      primaryCategory: "Сімейні",
    });
  },
};

export const SelectsPrimaryCategory: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("radio", { name: "Основна категорія: Для двох" }),
    );
    await expect(args.onSetEditing).toHaveBeenCalledWith({
      ...product,
      primaryCategory: "Для двох",
    });
  },
};

export const FiltersByAnyAssignedCategory: Story = {
  args: {
    editing: null,
    category: "Для двох",
    products: [
      product,
      {
        ...product,
        id: 2,
        name: "Діксіт",
        categories: ["Для двох"],
        primaryCategory: "Для двох",
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Каскадія")).toBeInTheDocument();
    await expect(canvas.getByText("Діксіт")).toBeInTheDocument();
  },
};

export const SavesCategorylessProduct: Story = {
  args: {
    editing: {
      ...product,
      categories: [],
      primaryCategory: null,
    },
    products: [
      {
        ...product,
        categories: [],
        primaryCategory: null,
      },
    ],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Без категорії")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Зберегти зміни" }));
    await expect(args.onSave).toHaveBeenCalledWith({
      ...product,
      categories: [],
      primaryCategory: null,
    });
  },
};
