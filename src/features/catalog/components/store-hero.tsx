import { Icon } from "@components/store/icon";
import type { Game } from "../types";
import { GameCover } from "./game-cover";

export function StoreHero({
  games,
  coverImprint,
}: {
  games: Game[];
  coverImprint: string;
}) {
  return (
    <section className="relative mb-10 grid min-h-[325px] overflow-hidden rounded-2xl bg-[#f0d6c8] md:grid-cols-[1.1fr_1fr]">
      <div className="relative z-10 px-7 py-9 md:px-10 md:py-11">
        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#ba79604d] px-3 py-1.5 text-xs font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-[#8c563d]" />
          ВІДКЛАДІТЬ ЕКРАНИ. ЗБЕРІТЬСЯ РАЗОМ.
        </span>
        <h1 className="max-w-lg font-serif text-[42px] leading-[1.05] tracking-[-.035em] md:text-[52px]">
          Хороші ігри.
          <br />
          Ще краща компанія.
        </h1>
        <p className="mt-4 max-w-[340px] text-sm leading-relaxed text-[#62564b]">
          Великі пригоди починаються за одним столом.
          <br className="hidden lg:block" /> Знайдіть гру для ваших особливих
          моментів.
        </p>
        <button
          onClick={() =>
            document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" })
          }
          className="mt-6 flex min-h-11 items-center gap-6 rounded-lg bg-[#334b3b] px-5 text-sm font-medium text-white hover:bg-[#233629] focus-visible:ring-2"
        >
          Знайти свою гру
          <Icon name="arrow" />
        </button>
      </div>
      <div className="relative hidden min-h-[330px] items-center justify-center md:flex">
        <div className="absolute h-[340px] w-[340px] rounded-full border border-[#bc85614d]" />
        <div className="absolute h-[430px] w-[430px] rounded-full border border-[#bc856133]" />
        <span className="absolute right-10 top-8 rotate-12 text-4xl text-[#a66d4e]">
          ✳
        </span>
        <div className="absolute left-[4%] top-16 w-[158px] -rotate-[17deg]">
          <GameCover game={games[1]} coverImprint={coverImprint} />
        </div>
        <div className="absolute right-[16%] top-8 w-[184px] rotate-[12deg]">
          <GameCover game={games[0]} coverImprint={coverImprint} />
        </div>
        <div className="absolute bottom-7 right-8 rotate-[-7deg] rounded-full bg-[#fcf6e8] px-5 py-3 text-center text-xs shadow-sm">
          Менше скролу.
          <br />
          <strong className="font-serif text-lg">Більше гри.</strong>
        </div>
      </div>
    </section>
  );
}
