export function formatMoney(amount: number): string {
  return `${amount.toLocaleString("uk-UA")} ₴`;
}

export function includesTwoPlayers(players: string): boolean {
  const [minimum, maximum = minimum] = players.split("–").map(Number);
  return minimum <= 2 && maximum >= 2;
}
