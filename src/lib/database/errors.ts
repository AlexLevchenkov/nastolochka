export function getStoreLoadErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Не вдалося завантажити дані магазину.";
}
