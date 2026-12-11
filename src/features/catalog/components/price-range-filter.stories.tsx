import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent, within } from "storybook/test";
import { PriceRangeFilter } from "./price-range-filter";

function InteractivePriceRange({
  initialMin = 0,
  initialMax = 3000,
  priceCeiling = 5000,
  onChange = fn(),
}: {
  initialMin?: number;
  initialMax?: number;
  priceCeiling?: number;
  onChange?: (minPrice: number, maxPrice: number) => void;
}) {
  const [range, setRange] = useState([initialMin, initialMax]);
  return (
    <PriceRangeFilter
      minPrice={range[0]}
      maxPrice={range[1]}
      priceCeiling={priceCeiling}
      onChange={(minPrice, maxPrice) => {
        setRange([minPrice, maxPrice]);
        onChange(minPrice, maxPrice);
      }}
    />
  );
}

const meta = {
  title: "Catalog/PriceRangeFilter",
  component: InteractivePriceRange,
  args: {
    onChange: fn(),
  },
} satisfies Meta<typeof InteractivePriceRange>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SynchronizesNumericInputsAndSlider: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const sliderGroup = canvas.getByRole("group", { name: "Діапазон цін" });
    const [minimumSlider, maximumSlider] =
      within(sliderGroup).getAllByRole("slider");
    const minimum = canvas.getByRole("spinbutton", { name: "Мінімальна ціна" });

    await expect(minimumSlider).toBeInTheDocument();
    await expect(maximumSlider).toBeInTheDocument();
    await expect(minimumSlider).toHaveAttribute("min", "0");
    await expect(maximumSlider).toHaveAttribute("min", "0");
    await expect(minimumSlider).toHaveAttribute("max", "5000");
    await expect(maximumSlider).toHaveAttribute("max", "5000");
    await expect(
      canvasElement.querySelectorAll('[data-testid="price-range-track"]'),
    ).toHaveLength(1);

    await userEvent.clear(minimum);
    await userEvent.type(minimum, "1200");
    await expect(minimum).toHaveValue(1200);
    await expect(minimumSlider).toHaveValue("1200");

    const maximum = canvas.getByRole("spinbutton", {
      name: "Максимальна ціна",
    });
    await userEvent.clear(maximum);
    await userEvent.type(
      maximum,
      "4200",
    );
    await expect(maximumSlider).toHaveValue("4200");
    await expect(args.onChange).toHaveBeenLastCalledWith(1200, 4200);
  },
};

export const KeepsMinimumBelowMaximum: Story = {
  args: { initialMin: 1500, initialMax: 2500 },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.clear(
      canvas.getByRole("spinbutton", { name: "Мінімальна ціна" }),
    );
    await userEvent.type(
      canvas.getByRole("spinbutton", { name: "Мінімальна ціна" }),
      "3000",
    );
    await userEvent.tab();
    await expect(
      canvas.getByRole("spinbutton", { name: "Мінімальна ціна" }),
    ).toHaveValue(2500);
  },
};

export const HandlesAnEmptyCatalog: Story = {
  args: {
    initialMin: 0,
    initialMax: 0,
    priceCeiling: 0,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("spinbutton", { name: "Мінімальна ціна" }),
    ).toHaveValue(0);
    await expect(
      canvas.getByRole("spinbutton", { name: "Максимальна ціна" }),
    ).toHaveValue(0);
    await expect(
      within(canvas.getByRole("group", { name: "Діапазон цін" })).getAllByRole(
        "slider",
      ),
    ).toHaveLength(2);
  },
};
