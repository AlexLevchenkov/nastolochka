import { describe, expect, it } from "vitest";
import { hasCategory } from "./category-utils";

describe("hasCategory", () => {
  it("matches any assigned category", () => {
    expect(hasCategory(["Сімейні", "Для двох"], "Для двох")).toBe(true);
  });

  it("does not match unassigned categories", () => {
    expect(hasCategory(["Сімейні"], "Для дітей")).toBe(false);
    expect(hasCategory([], "Для дітей")).toBe(false);
  });
});
