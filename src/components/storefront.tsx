"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { StoreFooter } from "@/components/store/store-footer";
import { StoreHeader } from "@/components/store/store-header";
import { CartView } from "@/features/cart/cart-view";
import { CatalogView } from "@/features/catalog/components/catalog-view";
import { ProductDetail } from "@/features/catalog/components/product-detail";
import { StoreHero } from "@/features/catalog/components/store-hero";
import { games } from "@/features/catalog/data";
import { includesTwoPlayers } from "@/features/catalog/format";
import type { CartItems, Game } from "@/features/catalog/types";
import type { StoreView } from "@/features/store/types";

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

function readCart(value: string | null): CartItems {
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
  const [view, setView] = useState<StoreView>("shop");
  const [category, setCategory] = useState("Усі ігри");
  const [query, setQuery] = useState("");
  const [maxPrice, setMaxPrice] = useState(3000);
  const [players, setPlayers] = useState(false);
  const [sale, setSale] = useState(false);
  const [sort, setSort] = useState("popular");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selected, setSelected] = useState<Game>(games[0]);
  const [notice, setNotice] = useState("");
  const [likes, setLikes] = useState<number[]>([]);
  const cartSnapshot = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    getServerCartSnapshot,
  );
  const cart = useMemo(() => {
    try {
      return readCart(cartSnapshot || null);
    } catch {
      return {};
    }
  }, [cartSnapshot]);

  const count = games.reduce((sum, game) => sum + (cart[game.id] ?? 0), 0);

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
    setCategory("Усі ігри");
    setMaxPrice(3000);
    setSale(false);
    setPlayers(false);
    setQuery("");
  }

  const filteredGames = useMemo(
    () =>
      games
        .filter(
          (game) =>
            (category === "Усі ігри" || game.category === category) &&
            game.name.toLocaleLowerCase("uk-UA").includes(query.toLocaleLowerCase("uk-UA")) &&
            game.price <= maxPrice &&
            (!sale || game.oldPrice !== undefined) &&
            (!players || includesTwoPlayers(game.players)) &&
            (view !== "favorites" || likes.includes(game.id)),
        )
        .sort((first, second) =>
          sort === "cheap"
            ? first.price - second.price
            : sort === "expensive"
              ? second.price - first.price
              : first.id - second.id,
        ),
    [category, query, maxPrice, sale, players, sort, view, likes],
  );

  function openGame(game: Game) {
    setSelected(game);
    setView("product");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#faf9f5] font-sans text-[#2c352d] selection:bg-[#f1c6b3]">
      <StoreHeader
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
              ? selected.name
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
          category === "Усі ігри" && <StoreHero />}

        {(view === "shop" ||
          view === "categories" ||
          view === "favorites") && (
          <CatalogView
            games={filteredGames}
            view={view}
            category={category}
            sale={sale}
            players={players}
            maxPrice={maxPrice}
            sort={sort}
            filtersOpen={filtersOpen}
            likedIds={likes}
            onChooseCategory={chooseCategory}
            onSetCategory={setCategory}
            onSetSale={setSale}
            onSetPlayers={setPlayers}
            onSetMaxPrice={setMaxPrice}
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

        {view === "product" && (
          <ProductDetail
            game={selected}
            onBack={() => setView("shop")}
            onAdd={() => updateCart(selected.id, 1)}
          />
        )}

        {view === "cart" && (
          <CartView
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

      <StoreFooter />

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
