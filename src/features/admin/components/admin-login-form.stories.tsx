import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, within } from "storybook/test";
import { fn } from "storybook/test";
import { AdminLoginForm } from "./admin-login-form";

const meta = {
  title: "Admin/AdminLoginForm",
  component: AdminLoginForm,
  tags: ["autodocs"],
  args: {
    username: "",
    password: "",
    error: "",
    submitting: false,
    onUsernameChange: fn(),
    onPasswordChange: fn(),
    onSubmit: fn(),
  },
} satisfies Meta<typeof AdminLoginForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Idle: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Вхід до адмінки")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Увійти" })).toBeEnabled();
  },
};

export const Submitting: Story = {
  args: { submitting: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Вхід…" })).toBeDisabled();
  },
};

export const InvalidCredentials: Story = {
  args: { error: "Невірне ім’я користувача або пароль." },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).getByRole("alert"),
    ).toBeInTheDocument();
  },
};
