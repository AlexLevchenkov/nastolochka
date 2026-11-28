import { Icon } from "@/components/store/icon";
import type { IconName } from "@/components/store/icon";
import type { AdminProduct } from "../types";

const categoryIcons: IconName[] = ["home", "crown", "users", "heart", "sun"];
const buttonClass =
  "flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#dce0d3] bg-white px-4 text-sm transition hover:bg-[#eff2e8] focus-visible:ring-2 focus-visible:ring-[#72845f]";

export function CategoriesPanel({
  products,
  categories,
  onOpenCategory,
}: {
  products: AdminProduct[];
  categories: string[];
  onOpenCategory: (category: string) => void;
}) {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {categories.map((category, index) => {
        const categoryProducts = products.filter(
          (product) => product.category === category,
        );
        const representative = categoryProducts[0];
        return (
          <section
            key={category}
            className="rounded-2xl border border-[#e0e4d8] bg-white p-6"
          >
            <span
              className="flex h-12 w-12 items-center justify-center rounded-xl"
              style={{ background: representative?.color ?? "#edf1e6" }}
            >
              <Icon name={categoryIcons[index % categoryIcons.length]} />
            </span>
            <h2 className="mt-5 font-serif text-2xl">{category}</h2>
            <p className="mt-2 text-sm text-[#69755e]">
              {categoryProducts.length} товарів у категорії
            </p>
            <button
              onClick={() => onOpenCategory(category)}
              className={`${buttonClass} mt-6 w-full`}
            >
              Переглянути товари
              <Icon name="arrow" />
            </button>
          </section>
        );
      })}
    </div>
  );
}
