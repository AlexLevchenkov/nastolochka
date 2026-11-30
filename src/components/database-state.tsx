export function DatabaseLoadingState({ label }: { label: string }) {
  return (
    <main
      className="grid min-h-[70vh] place-items-center px-5 text-center"
      aria-live="polite"
    >
      <p className="text-sm text-[#68745e]">{label}</p>
    </main>
  );
}

export function DatabaseErrorState({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string | null;
  onRetry: () => void;
}) {
  return (
    <main
      className="grid min-h-[70vh] place-items-center px-5 text-center"
      role="alert"
    >
      <div>
        <p className="text-lg font-semibold">{title}</p>
        {message && (
          <p className="mt-2 text-sm text-[#68745e]">{message}</p>
        )}
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 min-h-12 rounded-lg bg-[#354b39] px-5 text-sm text-white"
        >
          Повторити
        </button>
      </div>
    </main>
  );
}
