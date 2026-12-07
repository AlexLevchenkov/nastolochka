"use client";

import { useState } from "react";
import { Icon } from "@components";
import { formatMoney, GameCover } from "@catalog";
import type { CartItems, Game } from "@catalog";
import type {
  DeliveryMethod,
  DeliveryOption,
  Promotion,
} from "@store/types";

type SavedOrder = {
  id: string;
  total: number;
};

export function CartView({
  games,
  coverImprint,
  deliveryOptions,
  promotions,
  cart,
  update,
  clear,
  open,
  shop,
}: {
  games: Game[];
  coverImprint: string;
  deliveryOptions: DeliveryOption[];
  promotions: Promotion[];
  cart: CartItems;
  update: (id: number, delta: number) => void;
  clear: () => void;
  open: (game: Game) => void;
  shop: () => void;
}) {
  const [checkout, setCheckout] = useState(false);
  const [delivery, setDelivery] = useState<DeliveryMethod>("post");
  const [promo, setPromo] = useState("");
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoMessage, setPromoMessage] = useState("");
  const [saved, setSaved] = useState<SavedOrder | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    crypto.randomUUID(),
  );

  const items = games.filter((game) => (cart[game.id] ?? 0) > 0);
  const count = items.reduce((sum, game) => sum + cart[game.id], 0);
  const subtotal = items.reduce(
    (sum, game) => sum + game.price * cart[game.id],
    0,
  );
  const savings = items.reduce(
    (sum, game) =>
      sum + ((game.oldPrice ?? game.price) - game.price) * cart[game.id],
    0,
  );
  const discount = Math.round((subtotal * discountPercent) / 100);
  const deliveryOption =
    deliveryOptions.find((option) => option.id === delivery && option.enabled) ??
    deliveryOptions.find((option) => option.enabled);
  const deliveryMethod = deliveryOption?.id ?? delivery;
  const shipping =
    deliveryOption?.freeFrom !== undefined &&
    subtotal - discount >= deliveryOption.freeFrom
      ? 0
      : deliveryOption?.price ?? 0;
  const total = subtotal - discount + shipping;
  const inputClass =
    "mt-2 min-h-12 w-full min-w-0 rounded-lg border border-[#d7dacd] bg-[#faf9f5] px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#708363]";

  if (saved) {
    return (
      <section
        className="mx-auto max-w-2xl rounded-2xl bg-[#edf0e7] p-7 text-center md:p-12"
        aria-live="polite"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#d6e0cc]">
          <Icon name="bag" />
        </span>
        <p className="mt-5 text-sm font-semibold text-[#5d694e]">
          ЗАМОВЛЕННЯ ПРИЙНЯТО
        </p>
        <h1 className="mt-3 font-serif text-3xl">
          Ваш ігровий вечір сплановано!
        </h1>
        <p className="mt-4 text-sm leading-7">
          Замовлення № {saved.id} · {formatMoney(saved.total)}. Оплата та
          доставка узгоджуються окремо після обробки заявки.
        </p>
        <button
          onClick={shop}
          className="mt-7 min-h-12 rounded-lg bg-[#354b39] px-6 text-sm text-white focus-visible:ring-2"
        >
          Продовжити знайомство з іграми →
        </button>
      </section>
    );
  }

  return (
    <section>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-widest text-[#69735f]">
            ВАШ НАСТУПНИЙ ІГРОВИЙ ВЕЧІР
          </p>
          <h1 className="font-serif text-4xl">
            Кошик <span className="text-xl text-[#69735f]">({count})</span>
          </h1>
        </div>
        <button
          onClick={shop}
          className="min-h-11 text-sm underline underline-offset-4 focus-visible:ring-2"
        >
          ← Продовжити покупки
        </button>
      </div>

      {!count ? (
        <div className="rounded-2xl bg-[#eeeee4] p-10 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e3e5d8]">
            <Icon name="bag" />
          </span>
          <h2 className="mt-5 font-serif text-3xl">Тут поки що порожньо</h2>
          <p className="mt-3 text-sm text-[#62695b]">
            Але ваша наступна улюблена гра вже чекає в каталозі.
          </p>
          <button
            onClick={shop}
            className="mt-6 min-h-12 rounded-lg bg-[#354b39] px-6 text-sm text-white focus-visible:ring-2"
          >
            Знайти свою гру →
          </button>
        </div>
      ) : (
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">
            <div className="overflow-hidden rounded-2xl border border-[#dddfd3]">
              {items.map((game) => (
                <article
                  key={game.id}
                  className="flex flex-wrap items-center gap-4 border-b border-[#e3e4da] p-5 last:border-0 md:gap-6"
                >
                  <button
                    onClick={() => open(game)}
                    aria-label={`Переглянути ${game.name}`}
                    className="w-16 shrink-0 focus-visible:ring-2"
                  >
                    <GameCover game={game} coverImprint={coverImprint} />
                  </button>
                  <div className="min-w-0 flex-1">
                    {game.primaryCategory && (
                      <p className="text-xs text-[#68715f]">
                        {game.primaryCategory}
                      </p>
                    )}
                    <button
                      onClick={() => open(game)}
                      className="min-h-11 text-left text-base font-semibold focus-visible:ring-2"
                    >
                      {game.name}
                    </button>
                    <p className="text-sm">
                      {formatMoney(game.price)}{" "}
                      <span className="text-[#69735f]">/ шт.</span>
                    </p>
                  </div>
                  <div className="flex items-center rounded-lg border border-[#d5d9cb]">
                    <button
                      aria-label={`Зменшити кількість ${game.name}`}
                      onClick={() => update(game.id, -1)}
                      className="min-h-11 w-11 rounded-l-lg hover:bg-[#edf0e7] focus-visible:ring-2"
                    >
                      −
                    </button>
                    <span aria-live="polite" className="w-7 text-center text-sm">
                      {cart[game.id]}
                    </span>
                    <button
                      aria-label={`Збільшити кількість ${game.name}`}
                      onClick={() => update(game.id, 1)}
                      className="min-h-11 w-11 rounded-r-lg hover:bg-[#edf0e7] focus-visible:ring-2"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex w-full items-center justify-between gap-3 border-t border-[#e3e4da] pt-2 sm:w-auto sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                    <strong>{formatMoney(game.price * cart[game.id])}</strong>
                    <button
                      onClick={() => update(game.id, -cart[game.id])}
                      aria-label={`Видалити ${game.name} з кошика`}
                      className="min-h-11 text-sm text-[#a14e38] underline underline-offset-4 focus-visible:ring-2"
                    >
                      Видалити
                    </button>
                  </div>
                </article>
              ))}
              {!deliveryOptions.length && (
                <p role="alert" className="mt-3 text-sm text-[#9a392a]">
                  Наразі немає доступних способів доставки.
                </p>
              )}
            </div>
            <button
              onClick={() => {
                clear();
                setCheckout(false);
              }}
              className="mt-3 min-h-11 text-sm text-[#8a503c] underline underline-offset-4 focus-visible:ring-2"
            >
              Очистити кошик
            </button>

            {checkout && (
              <form
                className="mt-7 rounded-2xl border border-[#dddfd3] p-5 md:p-7"
                onSubmit={async (event) => {
                  event.preventDefault();
                  if (submitting) {
                    return;
                  }
                  const form = new FormData(event.currentTarget);
                  setSubmitting(true);
                  setError("");
                  try {
                    const response = await fetch("/api/orders", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        idempotencyKey,
                        customerName: form.get("name"),
                        phone: form.get("phone"),
                        email: form.get("email"),
                        city: form.get("city"),
                        deliveryMethod,
                        branch: form.get("branch") || undefined,
                        comment: form.get("comment") || undefined,
                        promotionCode: promo || undefined,
                        items: items.map((game) => ({
                          productId: game.id,
                          quantity: cart[game.id],
                        })),
                      }),
                    });
                    const payload = await response.json() as {
                      number?: string;
                      total?: number;
                      error?: string;
                    };
                    if (
                      !response.ok ||
                      !payload.number ||
                      typeof payload.total !== "number" ||
                      !Number.isFinite(payload.total)
                    ) {
                      throw new Error(payload.error ?? "Не вдалося оформити замовлення.");
                    }
                    clear();
                    setSaved({ id: payload.number, total: payload.total });
                    setIdempotencyKey(crypto.randomUUID());
                    setError("");
                  } catch (submitError) {
                    setError(
                      submitError instanceof Error
                        ? submitError.message
                        : "Не вдалося оформити замовлення.",
                    );
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                <h2 className="font-serif text-2xl">Контактні дані</h2>
                <p className="mt-2 text-sm leading-6 text-[#62695b]">
                  Дані замовлення надійдуть до магазину для подальшої обробки.
                </p>
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  <label className="min-w-0 text-sm">
                    Ім’я та прізвище
                    <input
                      name="name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      placeholder="Ім’я та прізвище"
                      className={inputClass}
                    />
                  </label>
                  <label className="min-w-0 text-sm">
                    Телефон
                    <input
                      name="phone"
                      type="tel"
                      required
                      minLength={10}
                      maxLength={120}
                      placeholder="+380 00 000 00 00"
                      className={inputClass}
                    />
                  </label>
                  <label className="min-w-0 text-sm">
                    Електронна пошта
                    <input
                      name="email"
                      type="email"
                      required
                      minLength={2}
                      maxLength={120}
                      placeholder="name@example.com"
                      className={inputClass}
                    />
                  </label>
                  <label className="min-w-0 text-sm">
                    Місто
                    <input
                      name="city"
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      placeholder="Ваше місто"
                      className={inputClass}
                    />
                  </label>
                </div>
                {deliveryMethod === "post" && (
                  <label className="mt-4 block text-sm">
                    {deliveryOption?.label ?? "Доставка"}: відділення або адреса
                    <input
                      name="branch"
                      required
                      placeholder="Номер відділення або адреса доставки"
                      maxLength={150}
                      className={inputClass}
                    />
                  </label>
                )}
                <label className="mt-4 block text-sm">
                  Коментар (необов’язково)
                  <textarea
                    name="comment"
                    rows={3}
                    maxLength={500}
                    className={`${inputClass} py-3`}
                  />
                </label>
                <div className="mt-5 rounded-lg bg-[#edf0e7] p-4 text-sm leading-6">
                  Оплата й доставка узгоджуються після підтвердження заявки.
                </div>
                <label className="mt-4 flex min-h-11 items-start gap-3 text-sm leading-6">
                  <input
                    required
                    type="checkbox"
                    className="mt-1.5 h-4 w-4 shrink-0 accent-[#41573f]"
                  />
                  <span>
                    Погоджуюсь на обробку контактних даних для оформлення замовлення.
                  </span>
                </label>
                {error && (
                  <p role="alert" className="mt-4 text-sm text-[#9a392a]">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={submitting || !deliveryOption}
                  className="mt-5 min-h-12 w-full rounded-lg bg-[#354b39] px-4 text-sm text-white focus-visible:ring-2"
                >
                  {submitting
                    ? "Оформлюємо…"
                    : deliveryOption
                      ? `Підтвердити замовлення · ${formatMoney(total)}`
                      : "Немає доступних способів доставки"}
                </button>
              </form>
            )}
          </div>
          <OrderSummary
            count={count}
            subtotal={subtotal}
            savings={savings}
            discount={discount}
            discountPercent={discountPercent}
            shipping={shipping}
            total={total}
            delivery={deliveryMethod}
            deliveryOptions={deliveryOptions}
            promo={promo}
            promoMessage={promoMessage}
            checkout={checkout}
            onSetDelivery={setDelivery}
            onSetPromo={setPromo}
            onApplyPromo={() => {
              const promotion = promotions.find(
                (item) =>
                  item.enabled &&
                  item.code === promo.trim().toUpperCase(),
              );
              setDiscountPercent(promotion?.discountPercent ?? 0);
              setPromoMessage(
                promotion
                  ? `Знижку ${promotion.discountPercent}% застосовано`
                  : "Промокод не знайдено. Перевірте код і спробуйте ще раз.",
              );
            }}
            onCheckout={() => {
              setCheckout(true);
              setError("");
            }}
          />
        </div>
      )}
    </section>
  );
}

function OrderSummary({
  count,
  subtotal,
  savings,
  discount,
  discountPercent,
  shipping,
  total,
  delivery,
  deliveryOptions,
  promo,
  promoMessage,
  checkout,
  onSetDelivery,
  onSetPromo,
  onApplyPromo,
  onCheckout,
}: {
  count: number;
  subtotal: number;
  savings: number;
  discount: number;
  discountPercent: number;
  shipping: number;
  total: number;
  delivery: DeliveryMethod;
  deliveryOptions: DeliveryOption[];
  promo: string;
  promoMessage: string;
  checkout: boolean;
  onSetDelivery: (method: DeliveryMethod) => void;
  onSetPromo: (value: string) => void;
  onApplyPromo: () => void;
  onCheckout: () => void;
}) {
  return (
    <aside className="min-w-0 rounded-2xl bg-[#edf0e7] p-6">
      <h2 className="font-serif text-2xl">Підсумок</h2>
      <dl className="mt-6 space-y-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt>Товари ({count})</dt>
          <dd>{formatMoney(subtotal)}</dd>
        </div>
        {savings > 0 && (
          <div className="flex justify-between gap-3 text-[#46603c]">
            <dt>Вигода від акцій</dt>
            <dd>{formatMoney(savings)}</dd>
          </div>
        )}
        {discountPercent > 0 && (
          <div className="flex justify-between gap-3">
            <dt>Промокод −{discountPercent}%</dt>
            <dd>−{formatMoney(discount)}</dd>
          </div>
        )}
      </dl>

      <fieldset className="mt-6 min-w-0 border-t border-[#d7dccd] pt-5">
        <legend className="sr-only">Спосіб доставки</legend>
        <p className="text-sm font-semibold">Доставка</p>
        {deliveryOptions.map((option) => (
          <label
            key={option.id}
            className="mt-3 flex min-h-11 cursor-pointer items-start gap-2 text-sm"
          >
            <input
              type="radio"
              name="delivery"
              value={option.id}
              checked={delivery === option.id}
              onChange={() => onSetDelivery(option.id)}
              className="mt-1 h-4 w-4 shrink-0 accent-[#41573f]"
            />
            <span>
              {option.label}
              <span className="mt-1 block text-xs leading-5 text-[#62695b]">
                {option.note}
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      <form
        className="mt-5"
        onSubmit={(event) => {
          event.preventDefault();
          onApplyPromo();
        }}
      >
        <label htmlFor="promo" className="text-sm">
          Промокод
        </label>
        <div className="mt-2 flex min-w-0 gap-2">
          <input
            id="promo"
            value={promo}
            onChange={(event) => onSetPromo(event.target.value)}
            placeholder="Введіть промокод"
            className="min-h-11 w-full min-w-0 rounded-lg border border-[#d0d6c7] bg-[#faf9f5] px-3 text-sm focus-visible:ring-2"
          />
          <button className="min-h-11 shrink-0 rounded-lg border border-[#bbc5af] px-3 text-sm focus-visible:ring-2">
            Додати
          </button>
        </div>
        <p aria-live="polite" className="mt-2 text-sm leading-6 text-[#526246]">
          {promoMessage || "Введіть промокод, якщо маєте його."}
        </p>
      </form>

      <div className="mt-5 flex justify-between gap-3 text-sm">
        <span>Доставка</span>
        <span>{shipping ? formatMoney(shipping) : "Безкоштовно"}</span>
      </div>
      <div
        aria-live="polite"
        className="mt-5 flex justify-between gap-3 border-t border-[#d1d7c7] pt-5 text-xl font-semibold"
      >
        <span>До сплати</span>
        <span>{formatMoney(total)}</span>
      </div>
      {!checkout && (
        <button
          onClick={onCheckout}
          className="mt-6 flex min-h-12 w-full items-center justify-center gap-3 rounded-lg bg-[#354b39] px-4 text-sm text-white hover:bg-[#253a29] focus-visible:ring-2"
        >
          До оформлення
          <Icon name="arrow" />
        </button>
      )}
      <p className="mt-4 text-sm leading-6 text-[#62695b]">
        Кошик зберігається в цьому браузері. Замовлення підтверджується окремо.
      </p>
    </aside>
  );
}
