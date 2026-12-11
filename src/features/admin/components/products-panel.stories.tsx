import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import type { AdminProduct } from "../types";
import { ProductsPanel } from "./products-panel";

const product: AdminProduct = {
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
  isPublished: true,
};

const meta = {
  title: "Admin/ProductsPanel",
  component: ProductsPanel,
  args: {
    products: [product],
    categories: ["Сімейні", "Для двох", "Для дітей"],
    query: "",
    category: "Усі категорії",
    publicationFilter: "all",
    editing: product,
    onSetQuery: fn(),
    onSetCategory: fn(),
    onSetPublicationFilter: fn(),
    onSetEditing: fn(),
    onSave: fn(),
    onDelete: fn(),
    onBulkPublicationChange: fn(async () => true),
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

export const StartsUnpublished: Story = {
  args: {
    editing: { ...product, isPublished: false },
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const publication = canvas.getByRole("checkbox", {
      name: "Опублікувати товар",
    });
    await expect(publication).not.toBeChecked();
    await userEvent.click(publication);
    await expect(args.onSetEditing).toHaveBeenCalledWith({
      ...product,
      isPublished: true,
    });
  },
};

export const PublishesFromTheProductList: Story = {
  args: {
    editing: null,
    products: [{ ...product, isPublished: false }],
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Опублікувати Каскадія" }),
    );
    await expect(args.onSave).toHaveBeenCalledWith({
      ...product,
      isPublished: true,
    });
  },
};

export const EditsAllProductDetails: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const section of [
      "Основне",
      "Ціна й акція",
      "Параметри гри",
      "Оформлення",
      "Публікація",
    ]) {
      await expect(
        canvas.getByRole("group", { name: section }),
      ).toBeInTheDocument();
    }

    const gameDetails = within(
      canvas.getByRole("group", { name: "Параметри гри" }),
    );
    for (const label of [
      "Мінімум гравців",
      "Максимум гравців",
      "Тривалість",
      "Вік",
    ]) {
      await expect(gameDetails.getByLabelText(label)).toBeInTheDocument();
    }

    for (const label of [
      "Назва",
      "Короткий опис",
      "Ціна, ₴",
      "Стара ціна, ₴",
      "Колір обкладинки",
      "Колір ілюстрації",
      "Ілюстрація",
      "Мінімум гравців",
      "Максимум гравців",
      "Тривалість",
      "Вік",
      "Позначка",
    ]) {
      await expect(canvas.getByLabelText(label)).toBeInTheDocument();
    }
  },
};

export const FiltersAndPublishesSelectedProducts: Story = {
  args: {
    editing: null,
    products: [
      { ...product, isPublished: false },
      { ...product, id: 2, name: "Опублікована гра", isPublished: true },
    ],
    publicationFilter: "unpublished",
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Каскадія")).toBeInTheDocument();
    await expect(canvas.queryByText("Опублікована гра")).not.toBeInTheDocument();
    await userEvent.click(
      canvas.getByRole("checkbox", { name: "Вибрати всі відфільтровані товари" }),
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Опублікувати вибрані" }),
    );
    await expect(args.onBulkPublicationChange).toHaveBeenCalledWith(
      [product.id],
      true,
    );
  },
};
