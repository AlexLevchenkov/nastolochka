import { describe, expect, it } from "vitest";
import {
  formatMoney,
  formatPlayerRange,
  getSupportedPlayerCounts,
  supportsPlayerCount,
} from "./format";

describe("catalog formatting helpers", () => {
  it("formats zero-price values with the hryvnia symbol", () => {
    expect(formatMoney(0)).toBe("0 ₴");
  });

  it("formats exact and ranged player counts", () => {
    expect(formatPlayerRange(2, 2)).toBe("2");
    expect(formatPlayerRange(2, 8)).toBe("2–8");
  });

  it("matches exact values and inclusive player-count ranges", () => {
    expect(supportsPlayerCount(2, 2, 2)).toBe(true);
    expect(supportsPlayerCount(2, 8, 2)).toBe(true);
    expect(supportsPlayerCount(2, 8, 8)).toBe(true);
    expect(supportsPlayerCount(2, 8, 9)).toBe(false);
  });

  it("lists unique supported player counts in ascending order", () => {
    expect(
      getSupportedPlayerCounts([
        { minPlayers: 2, maxPlayers: 4 },
        { minPlayers: 3, maxPlayers: 5 },
        { minPlayers: 1, maxPlayers: 1 },
      ]),
    ).toEqual([1, 2, 3, 4, 5]);
  });
});
