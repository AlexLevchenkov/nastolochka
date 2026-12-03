import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { AdministratorsPanel } from "./administrators-panel";

const meta = {
  title: "Admin/AdministratorsPanel",
  component: AdministratorsPanel,
  tags: ["autodocs"],
} satisfies Meta<typeof AdministratorsPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AccountAndSessionManagement: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText("Створити адміністратора"),
    ).toBeInTheDocument();
    await expect(canvas.getByText("Активні сесії")).toBeInTheDocument();
  },
};
