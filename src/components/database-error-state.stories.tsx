import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { DatabaseErrorState } from "./database-state";

const meta = {
  title: "System/DatabaseErrorState",
  component: DatabaseErrorState,
  args: {
    title: "Не вдалося завантажити магазин",
    message: "API недоступний",
    onRetry: fn(),
  },
} satisfies Meta<typeof DatabaseErrorState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Error: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Повторити" }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
  },
};
