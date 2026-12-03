import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, within } from "storybook/test";
import { AdminLogoutButton } from "./admin-logout-button";

const meta = {
  title: "Admin/AdminLogoutButton",
  component: AdminLogoutButton,
  tags: ["autodocs"],
  args: { onLogout: fn() },
} satisfies Meta<typeof AdminLogoutButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("button", { name: "Вийти" }),
    ).toBeEnabled();
  },
};
