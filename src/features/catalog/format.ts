import type { Game } from "./types";

export function formatMoney(amount: number): string {
  return `${amount.toLocaleString("uk-UA")} ₴`;
}

export function formatPlayerRange(minPlayers: number, maxPlayers: number): string {
  return minPlayers === maxPlayers
    ? String(minPlayers)
    : `${minPlayers}–${maxPlayers}`;
}

export function supportsPlayerCount(
  minPlayers: number,
  maxPlayers: number,
  count: number,
): boolean {
  return minPlayers <= count && count <= maxPlayers;
}

export function getSupportedPlayerCounts(
  products: Pick<Game, "minPlayers" | "maxPlayers">[],
): number[] {
  const counts = new Set<number>();
  for (const product of products) {
    for (let count = product.minPlayers; count <= product.maxPlayers; count += 1) {
      counts.add(count);
    }
  }
  return [...counts].sort((first, second) => first - second);
}
