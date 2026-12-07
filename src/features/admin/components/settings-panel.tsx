"use client";

import { useState } from "react";
import type {
  CheckoutConfiguration,
  DeliveryOption,
  Promotion,
  StoreSettings,
} from "@store/types";

const buttonClass =
  "flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#dce0d3] bg-white px-4 text-sm transition hover:bg-[#eff2e8] focus-visible:ring-2 focus-visible:ring-[#72845f]";
const inputClass =
  "mt-2 min-h-11 w-full min-w-0 rounded-lg border border-[#dce0d3] bg-[#fafbf7] px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#72845f]";

export function SettingsPanel({
  settings,
  onSubmit,
  checkoutConfiguration,
  configurationLoading,
  onSaveDeliveryOption,
  onSavePromotion,
  onDeletePromotion,
}: {
  settings: StoreSettings;
  onSubmit: (settings: StoreSettings) => void;
  checkoutConfiguration: CheckoutConfiguration | null;
  configurationLoading: boolean;
  onSaveDeliveryOption: (option: DeliveryOption) => Promise<void>;
  onSavePromotion: (
    promotion: Promotion,
    originalCode?: string,
  ) => Promise<void>;
  onDeletePromotion: (code: string) => Promise<void>;
}) {
  return (
    <div className="space-y-6">
      <form
        key={JSON.stringify(settings)}
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          onSubmit({
            storeName: String(formData.get("storeName")),
            slogan: String(formData.get("slogan")),
            contactEmail: String(formData.get("contactEmail")),
            coverImprint: String(formData.get("coverImprint")),
            sampleProductDescription: String(
              formData.get("sampleProductDescription"),
            ),
          });
        }}
        className="max-w-2xl rounded-2xl border border-[#e0e4d8] bg-white p-6"
      >
        <h2 className="font-serif text-2xl">Інформація про магазин</h2>
        <p className="mt-2 text-sm text-[#69755e]">
          Ці значення відображаються у вітрині магазину.
        </p>
        <div className="mt-6 space-y-5">
          <label className="block text-sm">
            Назва магазину
            <input
              required
              name="storeName"
              defaultValue={settings.storeName}
              className={inputClass}
            />
          </label>
          <label className="block text-sm">
            Слоган
            <input
              required
              name="slogan"
              defaultValue={settings.slogan}
              className={inputClass}
            />
          </label>
          <label className="block text-sm">
            Контактна пошта
            <input
              required
              type="email"
              name="contactEmail"
              defaultValue={settings.contactEmail}
              className={inputClass}
            />
          </label>
          <label className="block text-sm">
            Напис на коробці гри
            <input
              required
              name="coverImprint"
              defaultValue={settings.coverImprint}
              className={inputClass}
            />
          </label>
          <label className="block text-sm">
            Опис гри за замовчуванням
            <textarea
              required
              name="sampleProductDescription"
              rows={4}
              defaultValue={settings.sampleProductDescription}
              className={`${inputClass} py-3`}
            />
          </label>
        </div>
        <button className={`${buttonClass} mt-6 font-semibold`}>
          Зберегти зміни
        </button>
      </form>

      <section className="max-w-4xl rounded-2xl border border-[#e0e4d8] bg-white p-6">
        <h2 className="font-serif text-2xl">Способи доставки</h2>
        <p className="mt-2 text-sm text-[#69755e]">
          Зміни тарифів застосовуються до нових замовлень.
        </p>
        {configurationLoading && (
          <p role="status" className="mt-5 text-sm text-[#69755e]">
            Завантаження налаштувань оформлення…
          </p>
        )}
        {checkoutConfiguration && (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {checkoutConfiguration.deliveryOptions.map((option) => (
              <DeliveryOptionForm
                key={option.id}
                option={option}
                onSave={onSaveDeliveryOption}
              />
            ))}
          </div>
        )}
        {!configurationLoading &&
          checkoutConfiguration &&
          checkoutConfiguration.deliveryOptions.length === 0 && (
            <p className="mt-5 text-sm text-[#69755e]">
              Налаштування способів доставки недоступні.
            </p>
          )}
      </section>

      <section className="max-w-4xl rounded-2xl border border-[#e0e4d8] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl">Промокоди</h2>
            <p className="mt-2 text-sm text-[#69755e]">
              Активні промокоди можна використати під час оформлення.
            </p>
          </div>
        </div>
        {configurationLoading && (
          <p role="status" className="mt-5 text-sm text-[#69755e]">
            Завантаження промокодів…
          </p>
        )}
        {checkoutConfiguration && (
          <>
            <div className="mt-5 space-y-4">
              {checkoutConfiguration.promotions.map((promotion) => (
                <PromotionForm
                  key={promotion.code}
                  promotion={promotion}
                  onSave={onSavePromotion}
                  onDelete={onDeletePromotion}
                />
              ))}
              {!checkoutConfiguration.promotions.length && (
                <p className="text-sm text-[#69755e]">
                  Промокодів поки немає.
                </p>
              )}
            </div>
            <div className="mt-6 border-t border-[#e7eadf] pt-6">
              <h3 className="font-semibold">Додати промокод</h3>
              <PromotionForm onSave={onSavePromotion} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function DeliveryOptionForm({
  option,
  onSave,
}: {
  option: DeliveryOption;
  onSave: (option: DeliveryOption) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);

  return (
    <form
      key={JSON.stringify(option)}
      onSubmit={async (event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        setSaving(true);
        try {
          const freeFrom = String(formData.get("freeFrom"));
          await onSave({
            ...option,
            label: String(formData.get("label")).trim(),
            note: String(formData.get("note")).trim(),
            price: Number(formData.get("price")),
            freeFrom: freeFrom === "" ? undefined : Number(freeFrom),
            enabled: formData.get("enabled") === "on",
          });
        } finally {
          setSaving(false);
        }
      }}
      className="rounded-xl border border-[#e7eadf] p-5"
    >
      <h3 className="font-semibold">{option.id === "post" ? "Пошта" : "Самовивіз"}</h3>
      <div className="mt-4 space-y-4">
        <label className="block text-sm">
          Назва способу
          <input
            required
            name="label"
            defaultValue={option.label}
            className={inputClass}
          />
        </label>
        <label className="block text-sm">
          Пояснення для покупця
          <input
            required
            name="note"
            defaultValue={option.note}
            className={inputClass}
          />
        </label>
        <label className="block text-sm">
          Вартість, ₴
          <input
            required
            type="number"
            min="0"
            step="1"
            name="price"
            defaultValue={option.price}
            className={inputClass}
          />
        </label>
        <label className="block text-sm">
          Безкоштовно від, ₴
          <input
            type="number"
            min="0"
            step="1"
            name="freeFrom"
            defaultValue={option.freeFrom ?? ""}
            className={inputClass}
          />
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="enabled"
            defaultChecked={option.enabled}
            className="h-4 w-4 accent-[#41573f]"
          />
          Доступний для нових замовлень
        </label>
      </div>
      <button disabled={saving} className={`${buttonClass} mt-5 font-semibold`}>
        {saving ? "Збереження…" : "Зберегти спосіб"}
      </button>
    </form>
  );
}

function PromotionForm({
  promotion,
  onSave,
  onDelete,
}: {
  promotion?: Promotion;
  onSave: (promotion: Promotion, originalCode?: string) => Promise<void>;
  onDelete?: (code: string) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);

  return (
    <form
      key={promotion?.code ?? "new-promotion"}
      onSubmit={async (event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        setSaving(true);
        try {
          await onSave(
            {
              code: String(formData.get("code")).trim().toUpperCase(),
              discountPercent: Number(formData.get("discountPercent")),
              enabled: formData.get("enabled") === "on",
            },
            promotion?.code,
          );
        } finally {
          setSaving(false);
        }
      }}
      className="grid gap-3 rounded-xl border border-[#e7eadf] p-4 md:grid-cols-[minmax(0,1fr)_140px_auto_auto]"
    >
      <label className="min-w-0 text-sm">
        Код
        <input
          required
          minLength={2}
          maxLength={32}
          pattern="[A-Za-z0-9_-]+"
          name="code"
          defaultValue={promotion?.code ?? ""}
          className={inputClass}
        />
      </label>
      <label className="text-sm">
        Знижка, %
        <input
          required
          type="number"
          min="1"
          max="100"
          step="1"
          name="discountPercent"
          defaultValue={promotion?.discountPercent ?? 10}
          className={inputClass}
        />
      </label>
      {promotion && (
        <label className="flex min-h-11 items-center gap-2 self-end text-sm">
          <input
            type="checkbox"
            name="enabled"
            defaultChecked={promotion.enabled}
            className="h-4 w-4 accent-[#41573f]"
          />
          Активний
        </label>
      )}
      {!promotion && <input type="hidden" name="enabled" value="on" />}
      <div className="flex items-end gap-2">
        <button disabled={saving} className={buttonClass}>
          {saving ? "…" : promotion ? "Зберегти" : "Додати"}
        </button>
        {promotion && onDelete && (
          <button
            type="button"
            className={buttonClass}
            onClick={() => void onDelete(promotion.code)}
          >
            Видалити
          </button>
        )}
      </div>
    </form>
  );
}
