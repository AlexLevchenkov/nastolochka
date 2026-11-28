import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { StatusBadge } from "./status-badge";

const meta = {
  title: "Admin/StatusBadge",
  component: StatusBadge,
  tags: ["autodocs"],
} satisfies Meta<typeof StatusBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NewOrder: Story = {
  args: { status: "Нове" },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("Нове")).toBeInTheDocument();
  },
};

export const Completed: Story = {
  args: { status: "Виконано" },
};
