import { Icon } from "@components/store/icon";
import { formatMoney, formatPlayerRange } from "../format";
import type { Game } from "../types";
import { GameCover } from "./game-cover";

export function GameCard({
  game,
  onOpen,
  onAdd,
  liked,
  onToggleFavorite,
  coverImprint,
}: {
  game: Game;
  coverImprint: string;
  onOpen: () => void;
  onAdd: () => void;
  liked: boolean;
  onToggleFavorite: () => void;
}) {
  return (
    <article className="group min-w-0">
      <div className="relative flex h-[270px] items-center justify-center overflow-hidden rounded-2xl bg-[#eeede8] p-10">
        {game.badge && (
          <span
            className={`absolute left-3 top-3 z-10 rounded-full px-3 py-1.5 text-xs font-medium ${
              game.badge.includes("−")
                ? "bg-[#f5d9cb] text-[#813d29]"
                : "bg-white text-[#3c5141]"
            }`}
          >
            {game.badge}
          </span>
        )}
        <button
          onClick={onToggleFavorite}
          aria-label={liked ? "Прибрати з обраного" : "Додати в обране"}
          aria-pressed={liked}
          className="absolute right-2 top-2 z-10 flex min-h-11 w-11 items-center justify-center rounded-full bg-white/80 focus-visible:ring-2"
        >
          <Icon
            name="heart"
            className={liked ? "fill-[#e77c60] text-[#a33d27]" : ""}
          />
        </button>
        <button
          onClick={onOpen}
          aria-label={`Переглянути ${game.name}`}
          className="w-[146px] -rotate-6 transition duration-300 group-hover:rotate-0 group-hover:scale-105 focus-visible:ring-2"
        >
          <GameCover game={game} coverImprint={coverImprint} />
        </button>
      </div>
      <div className="pt-4">
        <div className="flex items-center justify-between gap-2">
          {game.primaryCategory && (
            <span className="text-xs text-[#677064]">
              {game.primaryCategory}
            </span>
          )}
          <span className="flex items-center gap-1 text-xs text-[#41644c]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#628369]" />
            В наявності
          </span>
        </div>
        <button
          onClick={onOpen}
          className="min-h-11 text-left text-lg font-semibold transition hover:text-[#b54e35] focus-visible:ring-2"
        >
          {game.name}
        </button>
        <div className="mb-4 flex flex-wrap gap-4 text-xs text-[#65665e]">
          <span className="flex items-center gap-1.5">
            <Icon name="users" small />
            {formatPlayerRange(game.minPlayers, game.maxPlayers)}
          </span>
          <span className="flex items-center gap-1.5">
            <Icon name="clock" small />
            {game.duration} хв
          </span>
          <span>{game.age}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <strong className="text-lg">{formatMoney(game.price)}</strong>
            {game.oldPrice && (
              <del className="text-sm text-[#76756c]">
                {formatMoney(game.oldPrice)}
              </del>
            )}
          </div>
          <button
            onClick={onAdd}
            aria-label={`Додати ${game.name} у кошик`}
            className="flex min-h-11 w-11 items-center justify-center rounded-xl border border-[#d8d8cd] transition hover:border-[#e88a70] hover:bg-[#f5d4c7] focus-visible:ring-2"
          >
            <Icon name="plus" />
          </button>
        </div>
      </div>
    </article>
  );
}
