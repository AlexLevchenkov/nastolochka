const buttonClass =
  "flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#dce0d3] bg-white px-4 text-sm transition hover:bg-[#eff2e8] focus-visible:ring-2 focus-visible:ring-[#72845f]";
const inputClass =
  "mt-2 min-h-11 w-full min-w-0 rounded-lg border border-[#dce0d3] bg-[#fafbf7] px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#72845f]";

export function SettingsPanel({ onSubmit }: { onSubmit: () => void }) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="max-w-2xl rounded-2xl border border-[#e0e4d8] bg-white p-6"
    >
      <h2 className="font-serif text-2xl">Інформація про магазин</h2>
      <p className="mt-2 text-sm text-[#69755e]">
        Приклад форми майбутньої адмінпанелі.
      </p>
      <div className="mt-6 space-y-5">
        {[
          ["Назва магазину", "Nastolochka"],
          ["Слоган", "Місце, де починається гра."],
          ["Контактна пошта", "hello@example.com"],
        ].map(([label, value]) => (
          <label key={label} className="block text-sm">
            {label}
            <input required defaultValue={value} className={inputClass} />
          </label>
        ))}
      </div>
      <button className={`${buttonClass} mt-6 font-semibold`}>
        Переглянути зміни · демо
      </button>
    </form>
  );
}
