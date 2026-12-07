import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { AdminHeader } from "./admin-header";

const meta = {
  title: "Admin/AdminHeader",
  component: AdminHeader,
  tags: ["autodocs"],
  args: {
    page: "overview",
    user: { username: "owner", role: "owner" },
  },
} satisfies Meta<typeof AdminHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AuthenticatedAdministrator: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText("PostgreSQL · дані магазину"),
    ).toBeInTheDocument();
    await expect(canvas.getByText("owner")).toBeInTheDocument();
  },
};
