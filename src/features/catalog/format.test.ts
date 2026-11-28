import { describe, expect, it } from "vitest";
import { formatMoney, includesTwoPlayers } from "./format";

describe("catalog formatting helpers", () => {
  it("formats zero-price values with the hryvnia symbol", () => {
    expect(formatMoney(0)).toBe("0 ₴");
  });

  it("detects whether a game supports two players", () => {
    expect(includesTwoPlayers("1–4")).toBe(true);
    expect(includesTwoPlayers("2")).toBe(true);
    expect(includesTwoPlayers("3–8")).toBe(false);
  });
});
