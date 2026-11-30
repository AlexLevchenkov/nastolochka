export type StoreLoadStatus = "loading" | "success" | "error";

export type StoreLoadState<T> =
  | { status: "loading"; data: null; error: null }
  | { status: "success"; data: T; error: null }
  | { status: "error"; data: null; error: string };

export function loadingStoreState<T>(): StoreLoadState<T> {
  return { status: "loading", data: null, error: null };
}

export function successfulStoreState<T>(data: T): StoreLoadState<T> {
  return { status: "success", data, error: null };
}

export function errorStoreState<T>(error: string): StoreLoadState<T> {
  return { status: "error", data: null, error };
}
