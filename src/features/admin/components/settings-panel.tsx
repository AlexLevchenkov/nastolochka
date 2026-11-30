import type { StoreSettings } from "@/lib/demo/mock-db";

const buttonClass =
  "flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#dce0d3] bg-white px-4 text-sm transition hover:bg-[#eff2e8] focus-visible:ring-2 focus-visible:ring-[#72845f]";
const inputClass =
  "mt-2 min-h-11 w-full min-w-0 rounded-lg border border-[#dce0d3] bg-[#fafbf7] px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#72845f]";

export function SettingsPanel({
  settings,
  onSubmit,
}: {
  settings: StoreSettings;
  onSubmit: (settings: StoreSettings) => void;
}) {
  const fields = [
    ["Назва магазину", "storeName", settings.storeName],
    ["Слоган", "slogan", settings.slogan],
    ["Контактна пошта", "contactEmail", settings.contactEmail],
  ];

  return (
    <form
      key={JSON.stringify(settings)}
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        onSubmit({
          ...settings,
          storeName: String(formData.get("storeName")),
          slogan: String(formData.get("slogan")),
          contactEmail: String(formData.get("contactEmail")),
        });
      }}
      className="max-w-2xl rounded-2xl border border-[#e0e4d8] bg-white p-6"
    >
      <h2 className="font-serif text-2xl">Інформація про магазин</h2>
      <p className="mt-2 text-sm text-[#69755e]">
        Назва й слоган відображаються у вітрині магазину.
      </p>
      <div className="mt-6 space-y-5">
        {fields.map(([label, name, value]) => (
          <label key={label} className="block text-sm">
            {label}
            <input
              required
              name={name}
              defaultValue={value}
              className={inputClass}
            />
          </label>
        ))}
      </div>
      <button className={`${buttonClass} mt-6 font-semibold`}>
        Зберегти зміни
      </button>
    </form>
  );
}
