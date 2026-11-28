import { Icon } from "./icon";
import type { StoreView } from "@/features/store/types";

export function StoreHeader({
  storeName,
  allGamesLabel,
  count,
  query,
  onSearch,
  navigate,
  onSale,
}: {
  storeName: string;
  allGamesLabel: string;
  count: number;
  query: string;
  onSearch: (query: string) => void;
  navigate: (view: StoreView) => void;
  onSale: () => void;
}) {
  return (
    <header>
      <div className="bg-[#344b39] px-5 py-2.5 text-center text-xs tracking-wide text-[#f4f1e5]">
        Трохи менше буденності — трохи більше гри <span className="ml-2">✳</span>
      </div>
      <div className="border-b border-[#e5e5db]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-5 gap-y-2 px-5 py-5 md:px-10 lg:px-16">
          <button
            onClick={() => navigate("shop")}
            aria-label="Nastolochka — головна"
            className="flex min-h-11 items-center gap-2.5 focus-visible:ring-2"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e9987d]">
              <Icon name="dice" />
            </span>
            <span className="font-serif text-[27px] font-bold tracking-[-.05em] md:text-[32px]">
              {storeName}<span className="text-[#bb634b]">.</span>
            </span>
          </button>

          <div className="relative order-3 w-full md:order-none md:mx-5 md:max-w-[440px] md:flex-1">
            <span className="absolute left-4 top-3.5 text-[#73796a]">
              <Icon name="search" />
            </span>
            <input
              aria-label="Знайти настільну гру"
              placeholder="Знайти ту саму гру..."
              value={query}
              onChange={(event) => onSearch(event.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#e0e1d7] bg-[#f2f2eb] pl-12 pr-4 text-sm outline-none placeholder:text-[#707568] focus-visible:ring-2 focus-visible:ring-[#708363]"
            />
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            <span className="hidden text-xs font-semibold lg:block">УКР</span>
            <button
              aria-label="Обрані ігри"
              onClick={() => navigate("favorites")}
              className="flex min-h-11 w-11 items-center justify-center rounded-lg hover:bg-[#eeeee5] focus-visible:ring-2"
            >
              <Icon name="heart" />
            </button>
            <span className="h-6 border-l border-[#dedfd5]" />
            <button
              onClick={() => navigate("cart")}
              aria-label={`Кошик, ${count} товарів`}
              className="flex min-h-11 items-center gap-2 rounded-lg px-1 focus-visible:ring-2"
            >
              <Icon name="bag" />
              <span className="hidden text-sm md:inline">Кошик</span>
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#edd4c4] px-1 text-xs">
                {count}
              </span>
            </button>
          </div>
        </div>
      </div>
      <nav aria-label="Головна навігація" className="border-b border-[#e5e5db]">
        <div className="mx-auto flex max-w-[1440px] items-center gap-6 overflow-x-auto px-5 text-sm md:gap-9 md:px-10 lg:px-16">
          <button
            onClick={() => navigate("shop")}
            className="flex min-h-14 shrink-0 items-center gap-2 border-b-2 border-[#d78a6e] font-semibold"
          >
            <Icon name="grid" />
            {allGamesLabel}
          </button>
          <button
            onClick={() => navigate("categories")}
            className="min-h-14 shrink-0 hover:text-[#ab4e35]"
          >
            Категорії
          </button>
          <button
            onClick={onSale}
            className="min-h-14 shrink-0 text-[#ae5038]"
          >
            Акції <span className="ml-1 rounded bg-[#f3e0d4] px-1.5 py-0.5 text-xs">%</span>
          </button>
          <span className="ml-auto hidden whitespace-nowrap text-xs text-[#727766] lg:block">
            Ваш наступний улюблений вечір — тут
          </span>
        </div>
      </nav>
    </header>
  );
}
