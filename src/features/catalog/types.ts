export type GameArt = "bird" | "desert" | "moon" | "forest";

export type Game = {
  id: number;
  name: string;
  subtitle: string;
  category: string;
  price: number;
  oldPrice?: number;
  color: string;
  ink: string;
  art: GameArt;
  players: string;
  duration: string;
  age: string;
  badge?: string;
};

export type Category = {
  name: string;
  icon: "grid" | "home" | "crown" | "users" | "heart" | "sun";
  detail: string;
  color: string;
};

export type CartItems = Record<number, number>;
