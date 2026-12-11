import { useState } from "react";
import "./price-range-filter.css";

export function PriceRangeFilter({
  minPrice,
  maxPrice,
  priceCeiling,
  onChange,
}: {
  minPrice: number;
  maxPrice: number;
  priceCeiling: number;
  onChange: (minPrice: number, maxPrice: number) => void;
}) {
  const sliderCeiling = Math.max(priceCeiling, 1);
  const [minDraft, setMinDraft] = useState(String(minPrice));
  const [maxDraft, setMaxDraft] = useState(String(maxPrice));
  const [activeInput, setActiveInput] = useState<"min" | "max" | null>(null);
  const [activeSlider, setActiveSlider] = useState<"min" | "max" | null>(null);
  const minPosition = (minPrice / sliderCeiling) * 100;
  const maxPosition = (maxPrice / sliderCeiling) * 100;

  function setMinPrice(value: number) {
    if (Number.isInteger(value) && value >= 0) {
      onChange(Math.min(value, maxPrice), maxPrice);
    }
  }

  function setMaxPrice(value: number) {
    if (
      Number.isInteger(value) &&
      value >= minPrice &&
      value <= sliderCeiling
    ) {
      onChange(minPrice, value);
    }
  }

  function commitMinPrice() {
    const value = Number(minDraft);
    const nextMinPrice = Number.isInteger(value)
      ? Math.min(Math.max(0, value), maxPrice)
      : minPrice;
    onChange(nextMinPrice, maxPrice);
    setMinDraft(String(nextMinPrice));
    setActiveInput(null);
  }

  function commitMaxPrice() {
    const value = Number(maxDraft);
    const nextMaxPrice = Number.isInteger(value)
      ? Math.max(minPrice, Math.min(sliderCeiling, value))
      : maxPrice;
    onChange(minPrice, nextMaxPrice);
    setMaxDraft(String(nextMaxPrice));
    setActiveInput(null);
  }

  return (
    <fieldset className="min-w-0 border-b border-[#e1e2d8] pb-5">
      <legend className="w-full min-w-0 max-w-full whitespace-normal pt-5 pb-4 text-sm font-semibold">
        Ціна, ₴
      </legend>
      <div className="mb-4 grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-sm">
        <label className="min-w-0">
          <span className="sr-only">Мінімальна ціна</span>
          <input
            aria-label="Мінімальна ціна"
            type="number"
            min={0}
            max={maxPrice}
            step={1}
            value={activeInput === "min" ? minDraft : minPrice}
            onFocus={() => {
              setMinDraft(String(minPrice));
              setActiveInput("min");
            }}
            onChange={(event) => {
              const value = event.currentTarget.value;
              setMinDraft(value);
              if (value !== "") setMinPrice(Number(value));
            }}
            onBlur={commitMinPrice}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
            className="min-h-10 w-full min-w-0 rounded-md border border-[#dedfd4] px-3 py-2"
          />
        </label>
        <span>—</span>
        <label className="min-w-0">
          <span className="sr-only">Максимальна ціна</span>
          <input
            aria-label="Максимальна ціна"
            type="number"
            min={minPrice}
            max={priceCeiling}
            step={1}
            value={activeInput === "max" ? maxDraft : maxPrice}
            onFocus={() => {
              setMaxDraft(String(maxPrice));
              setActiveInput("max");
            }}
            onChange={(event) => {
              const value = event.currentTarget.value;
              setMaxDraft(value);
              if (value !== "") setMaxPrice(Number(value));
            }}
            onBlur={commitMaxPrice}
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
            className="min-h-10 w-full min-w-0 rounded-md border border-[#dedfd4] px-3 py-2"
          />
        </label>
      </div>
      <div
        role="group"
        aria-label="Діапазон цін"
        className="relative h-6 w-full touch-none"
      >
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-[9px] right-[9px]"
        >
          <div className="absolute inset-0 flex items-center">
            <div
              data-testid="price-range-track"
              className="h-1.5 w-full rounded-full bg-[#ddded3]"
            />
            <div
              className="absolute h-1.5 rounded-full bg-[#41573f]"
              style={{
                left: `${minPosition}%`,
                width: `${maxPosition - minPosition}%`,
              }}
            />
          </div>
        </div>
        <input
          aria-label="Мінімальна ціна повзунком"
          aria-valuetext={`${minPrice} гривень`}
          type="range"
          min={0}
          max={sliderCeiling}
          step={1}
          value={minPrice}
          disabled={priceCeiling <= 0}
          onFocus={() => setActiveSlider("min")}
          onBlur={() => setActiveSlider(null)}
          onChange={(event) => setMinPrice(Number(event.currentTarget.value))}
          className="price-range-thumb"
          style={{
            zIndex:
              activeSlider === "min" ||
              (activeSlider === null && minPrice === maxPrice)
                ? 2
                : 1,
          }}
        />
        <input
          aria-label="Максимальна ціна повзунком"
          aria-valuetext={`${maxPrice} гривень`}
          type="range"
          min={0}
          max={sliderCeiling}
          step={1}
          value={maxPrice}
          disabled={priceCeiling <= 0}
          onFocus={() => setActiveSlider("max")}
          onBlur={() => setActiveSlider(null)}
          onChange={(event) => setMaxPrice(Number(event.currentTarget.value))}
          className="price-range-thumb"
          style={{
            zIndex:
              activeSlider === "max" ||
              (activeSlider === null && minPrice !== maxPrice)
                ? 2
                : 1,
          }}
        />
      </div>
    </fieldset>
  );
}
