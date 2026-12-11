"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { DatabaseErrorState, DatabaseLoadingState, StoreFooter, StoreHeader } from "@components";
import { CartView } from "@cart";
import {
  CatalogView,
  ProductDetail,
  StoreHero,
  getSupportedPlayerCounts,
  supportsPlayerCount,
} from "@catalog";
import { hasCategory } from "@catalog/category-utils";
import type { CartItems, Game } from "@catalog";
import type { StoreView } from "@/features/store/types";
import { catalogSettings } from "@store/static-data";
import { useStoreDatabase } from "@store/use-store-database";

const cartChangeEvent = "nastolochka-cart-change";
let memoryCartSnapshot = "";

function subscribeToCart(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(cartChangeEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(cartChangeEvent, callback);
  };
}

function getCartSnapshot() {
  try {
    memoryCartSnapshot =
      localStorage.getItem("nastolochka-cart") ??
      localStorage.getItem("igroteka-cart") ??
      "";
  } catch {
    return memoryCartSnapshot;
  }
  return memoryCartSnapshot;
}

function getServerCartSnapshot() {
  return "";
}

function readCart(value: string | null, games: Game[]): CartItems {
  if (!value) {
    return {};
  }

  const parsed: unknown = JSON.parse(value);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return {};
  }

  return Object.fromEntries(
    games.flatMap((game) => {
      const quantity = Reflect.get(parsed, game.id);
      return typeof quantity === "number" &&
        Number.isInteger(quantity) &&
        quantity > 0
        ? [[game.id, Math.min(99, quantity)]]
        : [];
    }),
  );
}

export function Storefront() {
  const {
    products: games,
    categories,
    settings,
    deliveryOptions,
    promotions,
    status,
    error,
    refresh,
  } = useStoreDatabase();
  const [view, setView] = useState<StoreView>("shop");
  const [category, setCategory] = useState(catalogSettings.allCategoryName);
  const [query, setQuery] = useState("");
  const [priceRange, setPriceRange] = useState<{
    min: number;
    max: number | null;
  }>({ min: 0, max: null });
  const [playerCount, setPlayerCount] = useState<number | null>(null);
  const [sale, setSale] = useState(false);
  const [sort, setSort] = useState("popular");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(games[0]?.id ?? 0);
  const [notice, setNotice] = useState("");
  const [likes, setLikes] = useState<number[]>([]);
  const cartSnapshot = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerCartSnapshot,
  );
  const cart = useMemo(() => {
    try {
      return readCart(cartSnapshot || null, games);
    } catch {
      return {};
    }
  }, [cartSnapshot, games]);

  const count = games.reduce((sum, game) => sum + (cart[game.id] ?? 0), 0);
  const selected = games.find((game) => game.id === selectedId);
  const priceCeiling = Math.max(0, ...games.map((game) => game.price));
  const maxPrice = Math.min(priceRange.max ?? priceCeiling, priceCeiling);
  const minPrice = Math.min(priceRange.min, maxPrice);
  const playerCounts = useMemo(() => getSupportedPlayerCounts(games), [games]);


  function saveCart(next: CartItems) {
    memoryCartSnapshot = JSON.stringify(next);
    try {
      localStorage.setItem("nastolochka-cart", memoryCartSnapshot);
      localStorage.removeItem("igroteka-cart");
    } catch {
      setNotice("Кошик діє лише до закриття сторінки.");
    } finally {
      window.dispatchEvent(new Event(cartChangeEvent));
    }
  }

  function updateCart(id: number, delta: number) {
    saveCart({
      ...cart,
      [id]: Math.min(99, Math.max(0, (cart[id] ?? 0) + delta)),
    });

    if (delta > 0) {
      setNotice("Гру додано до кошика");
      window.setTimeout(() => setNotice(""), 2500);
    }
  }

  function chooseCategory(name: string) {
    setCategory(name);
    setView("shop");
  }

  function resetFilters() {
    setCategory(catalogSettings.allCategoryName);
    setPriceRange({ min: 0, max: null });
    setSale(false);
    setPlayerCount(null);
    setQuery("");
  }

  const filteredGames = useMemo(
    () =>
      games
        .filter(
          (game) =>
            (category === catalogSettings.allCategoryName ||
              hasCategory(game.categories, category)) &&
            game.name.toLocaleLowerCase("uk-UA").includes(query.toLocaleLowerCase("uk-UA")) &&
            game.price >= minPrice &&
            game.price <= maxPrice &&
            (!sale || game.oldPrice !== undefined) &&
            (playerCount === null ||
              supportsPlayerCount(
                game.minPlayers,
                game.maxPlayers,
                playerCount,
              )) &&
            (view !== "favorites" || likes.includes(game.id)),
        )
        .sort((first, second) =>
          sort === "cheap"
            ? first.price - second.price
            : sort === "expensive"
              ? second.price - first.price
              : 0,
        ),
    [
      games,
      category,
      query,
      minPrice,
      maxPrice,
      sale,
      playerCount,
      sort,
      view,
      likes,
    ],
  );

  function openGame(game: Game) {
    setSelectedId(game.id);
    setView("product");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (status === "loading") {
    return (
      <DatabaseLoadingState label="Завантаження даних магазину…" />
    );
  }

  if (status === "error") {
    return (
      <DatabaseErrorState
        title="Не вдалося завантажити магазин"
        message={error}
        onRetry={() => void refresh()}
      />
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#faf9f5] font-sans text-[#2c352d] selection:bg-[#f1c6b3]">
      <StoreHeader
        storeName={settings.storeName}
        allGamesLabel={catalogSettings.allCategoryName}
        count={count}
        query={query}
        onSearch={(value) => {
          setQuery(value);
          setView("shop");
        }}
        navigate={(nextView) => {
          setView(nextView);
          if (nextView === "shop") {
            resetFilters();
          }
        }}
        onSale={() => {
          resetFilters();
          setSale(true);
          setView("shop");
        }}
      />

      <main className="mx-auto max-w-[1440px] px-5 pb-20 md:px-10 lg:px-16">
        <div className="flex min-h-14 items-center gap-2 text-xs text-[#74766a]">
          <button
            onClick={() => {
              resetFilters();
              setView("shop");
            }}
            className="min-h-11 hover:text-[#ab4e35]"
          >
            Головна
          </button>
          <span>/</span>
          <span className="text-[#374535]">
            {view === "product"
              ? selected?.name ?? "Товар"
              : view === "cart"
                ? "Кошик"
                : view === "categories"
                  ? "Категорії"
                  : view === "favorites"
                    ? "Обране"
                    : "Магазин"}
          </span>
        </div>

        {view === "shop" &&
          !query &&
          !sale &&
          category === catalogSettings.allCategoryName &&
          games.length >= 2 && (
            <StoreHero games={games} coverImprint={settings.coverImprint} />
          )}

        {(view === "shop" ||
          view === "categories" ||
          view === "favorites") && (
          <CatalogView
            games={filteredGames}
            allGames={games}
            categories={categories}
            coverImprint={settings.coverImprint}
            view={view}
            category={category}
            sale={sale}
            playerCount={playerCount}
            playerCounts={playerCounts}
            minPrice={minPrice}
            maxPrice={maxPrice}
            priceCeiling={priceCeiling}
            sort={sort}
            filtersOpen={filtersOpen}
            likedIds={likes}
            onChooseCategory={chooseCategory}
            onSetCategory={setCategory}
            onSetSale={setSale}
            onSetPlayerCount={setPlayerCount}
            onSetPriceRange={(min, max) => setPriceRange({ min, max })}
            onSetSort={setSort}
            onToggleFilters={() => setFiltersOpen((open) => !open)}
            onReset={resetFilters}
            onOpenGame={openGame}
            onAddGame={(id) => updateCart(id, 1)}
            onToggleFavorite={(id) =>
              setLikes((previous) =>
                previous.includes(id)
                  ? previous.filter((likedId) => likedId !== id)
                  : [...previous, id],
              )
            }
          />
        )}

        {view === "product" && selected && (
          <ProductDetail
            game={selected}
            coverImprint={settings.coverImprint}
            sampleProductDescription={settings.sampleProductDescription}
            deliveryLabel={
              deliveryOptions.find((option) => option.id === "post")?.label ?? ""
            }
            onBack={() => setView("shop")}
            onAdd={() => updateCart(selected.id, 1)}
          />
        )}

        {view === "cart" && (
          <CartView
            games={games}
            coverImprint={settings.coverImprint}
            deliveryOptions={deliveryOptions}
            promotions={promotions}
            cart={cart}
            update={updateCart}
            clear={() => saveCart({})}
            open={openGame}
            shop={() => {
              resetFilters();
              setView("shop");
            }}
          />
        )}

      </main>

      <StoreFooter
        storeName={settings.storeName}
        slogan={settings.slogan}
        contactEmail={settings.contactEmail}
      />

      {notice && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-4 whitespace-nowrap rounded-xl bg-[#304936] px-6 py-4 text-sm text-white shadow-xl"
        >
          {notice}
          <button
            onClick={() => {
              setView("cart");
              setNotice("");
            }}
            className="min-h-11 underline underline-offset-4"
          >
            У кошик →
          </button>
        </div>
      )}
    </div>
  );
}
