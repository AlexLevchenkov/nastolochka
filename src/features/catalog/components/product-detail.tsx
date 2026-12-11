import { Icon } from "@components/store/icon";
import { formatMoney, formatPlayerRange } from "../format";
import type { Game } from "../types";
import { GameCover } from "./game-cover";

export function ProductDetail({
  game,
  coverImprint,
  sampleProductDescription,
  deliveryLabel,
  onBack,
  onAdd,
}: {
  game: Game;
  coverImprint: string;
  sampleProductDescription: string;
  deliveryLabel?: string;
  onBack: () => void;
  onAdd: () => void;
}) {
  return (
    <section>
      <button onClick={onBack} className="mb-5 flex min-h-11 items-center gap-2 text-sm">
        ← Назад до магазину
      </button>
      <div className="grid gap-10 md:grid-cols-2">
        <div className="flex min-h-[480px] items-center justify-center rounded-2xl bg-[#eeede7] p-14">
          <div className="w-[240px] -rotate-6">
            <GameCover game={game} coverImprint={coverImprint} />
          </div>
        </div>
        <div className="py-6">
          <span className="text-sm text-[#64705c]">
            {game.primaryCategory
              ? `${game.primaryCategory} · Українською мовою`
              : "Українською мовою"}
          </span>
          <h1 className="mt-4 font-serif text-5xl">{game.name}</h1>
          <p className="mt-4 text-lg text-[#62695b]">{game.subtitle}</p>
          <div className="my-7 flex gap-8 border-y border-[#dddfd3] py-5">
            {[
              [formatPlayerRange(game.minPlayers, game.maxPlayers), "гравців"],
              [game.duration, "хвилин"],
              [game.age, "вік"],
            ].map(([value, label]) => (
              <div key={label}>
                <strong className="text-xl">{value}</strong>
                <p className="mt-1 text-sm text-[#62695b]">{label}</p>
              </div>
            ))}
          </div>
          <p className="text-sm leading-7 text-[#62695b]">
            {sampleProductDescription}
          </p>
          <div className="my-7 flex items-baseline gap-4">
            <strong className="text-3xl">{formatMoney(game.price)}</strong>
            {game.oldPrice && (
              <del className="text-[#737768]">{formatMoney(game.oldPrice)}</del>
            )}
            <span className="ml-auto text-sm text-[#3c6b45]">В наявності</span>
          </div>
          <button
            onClick={onAdd}
            className="flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#354b39] text-white hover:bg-[#253a29] focus-visible:ring-2"
          >
            <Icon name="bag" />
            Додати до кошика
          </button>
          {deliveryLabel && (
            <p className="mt-5 flex items-center gap-2 text-sm text-[#656e5d]">
              <Icon name="truck" />
              Доставка {deliveryLabel} по Україні
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
