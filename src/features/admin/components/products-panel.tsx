"use client";

import { Icon } from "@components/store/icon";
import { adminDefaults } from "@store/static-data";
import { hasCategory } from "@catalog/category-utils";
import { formatAdminMoney } from "../data";
import type { AdminProduct } from "../types";
import { StatusBadge } from "./status-badge";

const buttonClass =
  "flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#dce0d3] bg-white px-4 text-sm transition hover:bg-[#eff2e8] focus-visible:ring-2 focus-visible:ring-[#72845f]";
const inputClass =
  "min-h-11 w-full min-w-0 rounded-lg border border-[#dce0d3] bg-[#fafbf7] px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#72845f]";
const allCategoriesLabel = adminDefaults.allCategoriesLabel;

export function ProductsPanel({
  products,
  categories,
  query,
  category,
  editing,
  onSetQuery,
  onSetCategory,
  onSetEditing,
  onSave,
  onDelete,
}: {
  products: AdminProduct[];
  categories: string[];
  query: string;
  category: string;
  editing: AdminProduct | null;
  onSetQuery: (value: string) => void;
  onSetCategory: (value: string) => void;
  onSetEditing: (product: AdminProduct | null) => void;
  onSave: (product: AdminProduct) => void;
  onDelete: (product: AdminProduct) => void;
}) {
  const filteredProducts = products.filter(
    (product) =>
      product.name.toLocaleLowerCase("uk-UA").includes(query.toLocaleLowerCase("uk-UA")) &&
      (category === allCategoriesLabel ||
        hasCategory(product.categories, category)),
  );

  return (
    <>
      {editing && (
        <form
          className="mb-6 rounded-2xl border border-[#c8d4bb] bg-white p-6"
          onSubmit={(event) => {
            event.preventDefault();
            onSave(editing);
          }}
        >
          <h2 className="mb-5 font-serif text-2xl">
            {products.some((product) => product.id === editing.id)
              ? "Редагування товару"
              : "Новий товар"}{" "}
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="text-sm">
              Назва
              <input
                required
                maxLength={120}
                value={editing.name}
                onChange={(event) =>
                  onSetEditing({ ...editing, name: event.target.value })
                }
                className={`${inputClass} mt-2`}
              />
            </label>
            <label className="text-sm">
              Ціна, ₴
              <input
                required
                type="number"
                min="1"
                max="100000"
                value={editing.price}
                onChange={(event) =>
                  onSetEditing({ ...editing, price: Number(event.target.value) })
                }
                className={`${inputClass} mt-2`}
              />
            </label>
            <fieldset className="md:col-span-3">
              <legend className="text-sm">Категорії</legend>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                {categories.map((item) => (
                  <label
                    key={item}
                    className="flex min-h-11 items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      aria-label={`Категорія ${item}`}
                      checked={editing.categories.includes(item)}
                      onChange={(event) => {
                        const nextCategories = event.target.checked
                          ? [...editing.categories, item]
                          : editing.categories.filter(
                              (selected) => selected !== item,
                            );
                        const primaryCategory =
                          editing.primaryCategory &&
                          nextCategories.includes(editing.primaryCategory)
                            ? editing.primaryCategory
                            : null;
                        onSetEditing({
                          ...editing,
                          categories: nextCategories,
                          primaryCategory,
                        });
                      }}
                      className="h-4 w-4 accent-[#41573f]"
                    />
                    {item}
                  </label>
                ))}
                {!categories.length && (
                  <p className="py-2 text-sm text-[#69755e]">
                    Додайте категорії у відповідному розділі адмінки.
                  </p>
                )}
              </div>
            </fieldset>
            {editing.categories.length > 0 && (
              <fieldset className="md:col-span-3">
                <legend className="text-sm">Основна категорія</legend>
                <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                  {editing.categories.map((item) => (
                    <label
                      key={item}
                      className="flex min-h-11 items-center gap-2 text-sm"
                    >
                      <input
                        type="radio"
                        required
                        name={`primary-category-${editing.id}`}
                        aria-label={`Основна категорія: ${item}`}
                        value={item}
                        checked={editing.primaryCategory === item}
                        onChange={() =>
                          onSetEditing({ ...editing, primaryCategory: item })
                        }
                        className="h-4 w-4 accent-[#41573f]"
                      />
                      {item}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <label className="flex min-h-11 items-center gap-2 text-sm md:col-span-3">
              <input
                type="checkbox"
                aria-label="Опублікувати товар"
                checked={editing.isPublished}
                onChange={(event) =>
                  onSetEditing({
                    ...editing,
                    isPublished: event.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#41573f]"
              />
              Опублікувати товар у вітрині
            </label>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button className={`${buttonClass} font-semibold`}>
              Зберегти зміни
            </button>
            <button
              type="button"
              onClick={() => onSetEditing(null)}
              className={buttonClass}
            >
              Скасувати
            </button>
          </div>
        </form>
      )}

      <section className="min-w-0 overflow-hidden rounded-2xl border border-[#e0e4d8] bg-white">
        <div className="flex flex-wrap items-center gap-3 p-5">
          <h2 className="mr-auto font-semibold">
            Каталог{" "}
            <span className="ml-2 text-sm text-[#69755e]">{products.length}</span>
          </h2>
          <div className="w-full md:w-64">
            <input
              aria-label="Пошук товарів в адмінці"
              value={query}
              onChange={(event) => onSetQuery(event.target.value)}
              placeholder="Знайти гру…"
              className={inputClass}
            />
          </div>
          <select
            aria-label="Категорія товарів"
            value={category}
            onChange={(event) => onSetCategory(event.target.value)}
            className={`${inputClass} md:max-w-52`}
          >
            {[allCategoriesLabel, ...categories].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-y border-[#e7eadf] bg-[#f8f9f4] text-[#68745e]">
              <tr>
                {["Товар", "Артикул", "Категорії", "Ціна", "Видимість", ""].map(
                  (heading, index) => (
                    <th
                      key={`${heading}-${index}`}
                      scope="col"
                      className="px-5 py-4 font-medium"
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr
                  key={product.id}
                  className="border-b border-[#edf0e6] last:border-0"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <span
                        style={{
                          background: product.color,
                          color: product.ink,
                        }}
                        className="flex h-12 w-10 shrink-0 items-center justify-center rounded-sm border border-black/10 shadow-sm"
                      >
                        <Icon name="dice" />
                      </span>
                      <span className="font-semibold">{product.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-[#69755e]">
                    NST-{String(product.id).padStart(3, "0")}
                  </td>
                  <td className="px-5 py-4">
                    {product.categories.length
                      ? product.categories
                          .map((item) =>
                            item === product.primaryCategory
                              ? `${item} (основна)`
                              : item,
                          )
                          .join(", ")
                      : "Без категорії"}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold">
                    {formatAdminMoney(product.price)}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge
                      status={
                        product.isPublished
                          ? "Опубліковано"
                          : "Не опубліковано"
                      }
                    />
                  </td>
                  <td className="pr-4">
                    <div className="flex gap-2">
                      <button
                        aria-label={`${product.isPublished ? "Вимкнути" : "Опублікувати"} ${product.name}`}
                        onClick={() =>
                          onSave({
                            ...product,
                            isPublished: !product.isPublished,
                          })
                        }
                        className={buttonClass}
                      >
                        {product.isPublished ? "Вимкнути" : "Опублікувати"}
                      </button>
                      <button
                        onClick={() => {
                          onSetEditing(product);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={buttonClass}
                      >
                        Редагувати
                      </button>
                      <button
                        onClick={() => onDelete(product)}
                        className={`${buttonClass} text-[#9a4b3e]`}
                      >
                        Видалити
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!filteredProducts.length && (
          <p className="p-8 text-center text-sm">Товарів не знайдено.</p>
        )}
        <p className="border-t border-[#e7eadf] px-5 py-4 text-sm text-[#69755e]">
          Показано {filteredProducts.length} із {products.length} товарів
        </p>
      </section>
    </>
  );
}
