import { useState } from "react";
import { Icon } from "@components/store/icon";
import type { IconName } from "@components/store/icon";
import type { Category } from "@catalog/types";
import { hasCategory } from "@catalog/category-utils";
import type { AdminProduct } from "../types";

const categoryIcons: IconName[] = ["grid", "home", "crown", "users", "heart", "sun"];
const buttonClass =
  "flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#dce0d3] bg-white px-4 text-sm transition hover:bg-[#eff2e8] focus-visible:ring-2 focus-visible:ring-[#72845f]";

export function CategoriesPanel({
  products,
  categories,
  onOpenCategory,
  onSave,
  onDelete,
}: {
  products: AdminProduct[];
  categories: Category[];
  onOpenCategory: (category: string) => void;
  onSave: (category: Category, originalName?: string) => void;
  onDelete: (name: string) => void;
}) {
  const [editing, setEditing] = useState<Category | null>(null);
  const [originalName, setOriginalName] = useState<string>();

  function startCreate() {
    setOriginalName(undefined);
    setEditing({
      name: "",
      icon: "grid",
      detail: "",
      color: "#edf1e6",
    });
  }

  return (
    <>
      <button onClick={startCreate} className={`${buttonClass} mb-5`}>
        <Icon name="plus" />
        Додати категорію
      </button>

      {editing && (
        <form
          className="mb-6 grid gap-4 rounded-2xl border border-[#c8d4bb] bg-white p-6 md:grid-cols-4"
          onSubmit={(event) => {
            event.preventDefault();
            onSave(editing, originalName);
            setEditing(null);
          }}
        >
          <label className="text-sm">
            Назва
            <input
              required
              maxLength={80}
              value={editing.name}
              onChange={(event) =>
                setEditing({ ...editing, name: event.target.value })
              }
              className="mt-2 min-h-11 w-full rounded-lg border border-[#dce0d3] px-3"
            />
          </label>
          <label className="text-sm">
            Опис
            <input
              required
              maxLength={120}
              value={editing.detail}
              onChange={(event) =>
                setEditing({ ...editing, detail: event.target.value })
              }
              className="mt-2 min-h-11 w-full rounded-lg border border-[#dce0d3] px-3"
            />
          </label>
          <label className="text-sm">
            Іконка
            <select
              value={editing.icon}
              onChange={(event) =>
                setEditing({
                  ...editing,
                  icon: event.target.value as Category["icon"],
                })
              }
              className="mt-2 min-h-11 w-full rounded-lg border border-[#dce0d3] px-3"
            >
              {categoryIcons.map((icon) => (
                <option key={icon}>{icon}</option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Колір
            <input
              type="color"
              value={editing.color}
              onChange={(event) =>
                setEditing({ ...editing, color: event.target.value })
              }
              className="mt-2 h-11 w-full rounded-lg border border-[#dce0d3]"
            />
          </label>
          <div className="flex gap-3 md:col-span-4">
            <button className={buttonClass}>Зберегти</button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className={buttonClass}
            >
              Скасувати
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => {
          const categoryProducts = products.filter(
            (product) => hasCategory(product.categories, category.name),
          );
          const representative = categoryProducts[0];
          return (
            <section
              key={category.name}
              className="rounded-2xl border border-[#e0e4d8] bg-white p-6"
            >
              <span
                className="flex h-12 w-12 items-center justify-center rounded-xl"
                style={{ background: representative?.color ?? category.color }}
              >
                <Icon name={category.icon} />
              </span>
              <h2 className="mt-5 font-serif text-2xl">{category.name}</h2>
              <p className="mt-2 text-sm text-[#69755e]">{category.detail}</p>
              <p className="mt-2 text-sm text-[#69755e]">
                {categoryProducts.length} товарів у категорії
              </p>
              <div className="mt-6 flex gap-2">
                <button
                  onClick={() => onOpenCategory(category.name)}
                  className={`${buttonClass} flex-1`}
                >
                  Товари
                  <Icon name="arrow" />
                </button>
                <button
                  aria-label={`Редагувати ${category.name}`}
                  onClick={() => {
                    setOriginalName(category.name);
                    setEditing(category);
                  }}
                  className={`${buttonClass} px-3`}
                >
                  Ред.
                </button>
                <button
                  aria-label={`Видалити ${category.name}`}
                  onClick={() => onDelete(category.name)}
                  className={`${buttonClass} px-3 text-[#9a4b3e]`}
                >
                  Видалити
                </button>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
