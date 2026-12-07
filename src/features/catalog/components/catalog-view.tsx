import { Icon } from "@components";
import { allGamesCategory, catalogSettings } from "@store/static-data";
import type { Category } from "../types";
import type { Game } from "../types";
import { hasCategory } from "../category-utils";
import { GameCard } from "./game-card";

export function CatalogView({
  games,
  allGames,
  categories,
  coverImprint,
  view,
  category,
  sale,
  players,
  maxPrice,
  sort,
  filtersOpen,
  likedIds,
  onChooseCategory,
  onSetCategory,
  onSetSale,
  onSetPlayers,
  onSetMaxPrice,
  onSetSort,
  onToggleFilters,
  onReset,
  onOpenGame,
  onAddGame,
  onToggleFavorite,
}: {
  games: Game[];
  allGames: Game[];
  categories: Category[];
  coverImprint: string;
  view: "shop" | "categories" | "favorites";
  category: string;
  sale: boolean;
  players: boolean;
  maxPrice: number;
  sort: string;
  filtersOpen: boolean;
  likedIds: number[];
  onChooseCategory: (name: string) => void;
  onSetCategory: (name: string) => void;
  onSetSale: (value: boolean) => void;
  onSetPlayers: (value: boolean) => void;
  onSetMaxPrice: (value: number) => void;
  onSetSort: (value: string) => void;
  onToggleFilters: () => void;
  onReset: () => void;
  onOpenGame: (game: Game) => void;
  onAddGame: (id: number) => void;
  onToggleFavorite: (id: number) => void;
}) {
  const categoryOptions = [allGamesCategory, ...categories];

  return (
    <>
      {(view === "shop" || view === "categories") && (
        <CategoryTiles
          categories={categoryOptions}
          selected={category}
          onChoose={onChooseCategory}
        />
      )}

      {view === "categories" && (
        <CategoryDirectory categories={categories} onChoose={onChooseCategory} />
      )}

      {(view === "shop" || view === "favorites") && (
        <section id="catalog" className="scroll-mt-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <h2 className="font-serif text-4xl tracking-tight">
                {view === "favorites"
                  ? "Обрані ігри"
                  : sale
                    ? "Ігри зі знижкою"
                    : category === catalogSettings.allCategoryName
                      ? "Магазин ігор"
                      : category}
              </h2>
              <span className="text-sm text-[#74766b]">{games.length} ігор</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onToggleFilters}
                aria-expanded={filtersOpen}
                className="flex min-h-11 items-center gap-2 rounded-lg border border-[#ddded3] px-3 text-sm lg:hidden"
              >
                <Icon name="sliders" />
                Фільтри
              </button>
              <label className="flex items-center gap-2 text-sm">
                <span className="hidden text-[#73766b] md:inline">Сортувати:</span>
                <select
                  aria-label="Сортування ігор"
                  value={sort}
                  onChange={(event) => onSetSort(event.target.value)}
                  className="min-h-11 max-w-[200px] rounded-lg border border-[#ddded3] bg-transparent px-3 text-sm focus-visible:ring-2"
                >
                  <option value="popular">За популярністю</option>
                  <option value="cheap">Спочатку дешевші</option>
                  <option value="expensive">Спочатку дорожчі</option>
                </select>
              </label>
            </div>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-[218px_minmax(0,1fr)]">
            <FilterPanel
              allGames={allGames}
              categories={categoryOptions}
              category={category}
              sale={sale}
              players={players}
              maxPrice={maxPrice}
              filtersOpen={filtersOpen}
              onSetCategory={onSetCategory}
              onSetSale={onSetSale}
              onSetPlayers={onSetPlayers}
              onSetMaxPrice={onSetMaxPrice}
              onReset={onReset}
              onChooseCategory={onChooseCategory}
            />
            <div className="min-w-0">
              {games.length ? (
                <div className="grid grid-cols-1 gap-x-5 gap-y-9 min-[480px]:grid-cols-2 xl:grid-cols-3">
                  {games.map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      coverImprint={coverImprint}
                      onOpen={() => onOpenGame(game)}
                      onAdd={() => onAddGame(game.id)}
                      liked={likedIds.includes(game.id)}
                      onToggleFavorite={() => onToggleFavorite(game.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#c5c9b9] p-12 text-center">
                  <h3 className="font-serif text-2xl">Поки що жодної гри</h3>
                  <p className="mt-3 text-sm">
                    Спробуйте інші фільтри або додайте ігри в обране.
                  </p>
                  <button
                    onClick={onReset}
                    className="mt-5 min-h-11 rounded-lg bg-[#354b39] px-5 text-sm text-white"
                  >
                    Скинути фільтри
                  </button>
                </div>
              )}
              <p className="mt-10 text-center text-sm text-[#72776a]">
                Показано {games.length} з {games.length} ігор · Кожна варта
                вашого вечора
              </p>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function CategoryTiles({
  categories,
  selected,
  onChoose,
}: {
  categories: Category[];
  selected: string;
  onChoose: (name: string) => void;
}) {
  return (
    <section className="mb-11 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
      {categories.map((item) => (
        <button
          key={item.name}
          onClick={() => onChoose(item.name)}
          aria-pressed={selected === item.name}
          className={`flex min-h-[93px] items-center gap-3 rounded-xl border px-4 text-left transition hover:border-[#b77a60] focus-visible:ring-2 ${
            selected === item.name
              ? "border-[#d0aa91] bg-[#f4e9df]"
              : "border-[#e4e4da] bg-transparent"
          }`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eeece2] text-[#59684e]">
            <Icon name={item.icon} />
          </span>
          <span className="text-sm font-medium">{item.name}</span>
        </button>
      ))}
    </section>
  );
}

function CategoryDirectory({
  categories,
  onChoose,
}: {
  categories: Category[];
  onChoose: (name: string) => void;
}) {
  return (
    <section>
      <h1 className="font-serif text-4xl">Кожному — своя гра</h1>
      <p className="mt-3 text-[#65695e]">Оберіть настрій для наступного вечора.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {categories.map((item) => (
          <button
            key={item.name}
            onClick={() => onChoose(item.name)}
            className="flex min-h-44 items-center gap-6 rounded-2xl p-8 text-left hover:shadow-md focus-visible:ring-2"
            style={{ background: item.color }}
          >
            <Icon name={item.icon} />
            <div>
              <h2 className="font-serif text-2xl">{item.name}</h2>
              <p className="mt-2 text-sm">{item.detail}</p>
            </div>
            <Icon name="arrow" />
          </button>
        ))}
      </div>
    </section>
  );
}

function FilterPanel({
  allGames,
  categories,
  category,
  sale,
  players,
  maxPrice,
  filtersOpen,
  onSetCategory,
  onSetSale,
  onSetPlayers,
  onSetMaxPrice,
  onReset,
  onChooseCategory,
}: {
  allGames: Game[];
  categories: Category[];
  category: string;
  sale: boolean;
  players: boolean;
  maxPrice: number;
  filtersOpen: boolean;
  onSetCategory: (name: string) => void;
  onSetSale: (value: boolean) => void;
  onSetPlayers: (value: boolean) => void;
  onSetMaxPrice: (value: number) => void;
  onReset: () => void;
  onChooseCategory: (name: string) => void;
}) {
  const recommendedCategory = categories.find(
    (item) => item.name !== catalogSettings.allCategoryName,
  );

  return (
    <aside className={`${filtersOpen ? "block" : "hidden"} rounded-xl border border-[#e1e2d8] p-5 lg:block`}>
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-semibold">Фільтри</h3>
        <button
          onClick={onReset}
          className="min-h-11 text-xs text-[#826850] underline underline-offset-4"
        >
          Скинути
        </button>
      </div>
      <fieldset className="border-b border-[#e1e2d8] pb-5">
        <legend className="mb-2 text-sm font-semibold">Категорія</legend>
        {categories.map((item) => (
          <label
            key={item.name}
            className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm"
          >
            <input
              type="checkbox"
              checked={category === item.name}
              onChange={() =>
                onSetCategory(
                  category === item.name
                    ? catalogSettings.allCategoryName
                    : item.name,
                )
              }
              className="accent-[#d77d61] h-4 w-4 shrink-0"
            />
            {item.name}
            <span className="ml-auto text-xs text-[#777b6e]">
              {item.name === catalogSettings.allCategoryName
                ? allGames.length
                : allGames.filter((game) =>
                    hasCategory(game.categories, item.name),
                  ).length}
            </span>
          </label>
        ))}
      </fieldset>
      <fieldset className="min-w-0 border-b border-[#e1e2d8] pb-5">
        <legend className="w-full min-w-0 max-w-full whitespace-normal pt-5 pb-4 text-sm font-semibold">
          Ціна, ₴
        </legend>
        <div className="mb-4 grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-sm">
          <span className="min-w-0 rounded-md border border-[#dedfd4] px-3 py-2">0</span>
          <span>—</span>
          <output className="min-w-0 rounded-md border border-[#dedfd4] px-3 py-2">
            {maxPrice}
          </output>
        </div>
        <input
          aria-label="Максимальна ціна"
          type="range"
          min={catalogSettings.minimumPrice}
          max={catalogSettings.maximumPrice}
          step={catalogSettings.priceStep}
          value={maxPrice}
          onChange={(event) => onSetMaxPrice(Number(event.target.value))}
          className="block h-5 w-full min-w-0 accent-[#41573f]"
        />
      </fieldset>
      <fieldset className="min-w-0 border-b border-[#e1e2d8] pb-5">
        <legend className="w-full min-w-0 max-w-full whitespace-normal pt-5 pb-2 text-sm font-semibold">
          Кількість гравців
        </legend>
        <label className="flex min-h-11 min-w-0 items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={players}
            onChange={(event) => onSetPlayers(event.target.checked)}
            className="accent-[#d77d61] h-4 w-4 shrink-0"
          />
          <span className="min-w-0">Для двох гравців</span>
        </label>
      </fieldset>
      <label className="flex min-h-14 items-center gap-2 pt-3 text-sm">
        <input
          type="checkbox"
          checked={sale}
          onChange={(event) => onSetSale(event.target.checked)}
          className="accent-[#d77d61] h-4 w-4 shrink-0"
        />
        Тільки зі знижкою
      </label>
      {recommendedCategory && (
        <div className="mt-6 rounded-lg bg-[#edf0e6] p-4">
          <Icon name="sun" />
          <p className="mt-3 font-serif text-lg">Не знаєте, що обрати?</p>
          <p className="mt-2 text-sm leading-relaxed text-[#616c57]">
            Почніть із категорії «{recommendedCategory.name}».
          </p>
          <button
            onClick={() => onChooseCategory(recommendedCategory.name)}
            className="mt-3 min-h-11 text-sm font-semibold underline underline-offset-4"
          >
            Ігри категорії →
          </button>
        </div>
      )}
    </aside>
  );
}
