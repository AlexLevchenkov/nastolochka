import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DatabaseLoadingState } from "./database-state";

const meta = {
  title: "System/DatabaseLoadingState",
  component: DatabaseLoadingState,
  args: {
    label: "Завантаження даних магазину…",
  },
} satisfies Meta<typeof DatabaseLoadingState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {};
