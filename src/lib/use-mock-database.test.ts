import { describe, expect, it } from "vitest";

import { getStoreLoadErrorMessage } from "./database/errors";

describe("store database loading error", () => {
  it("uses an Error message when it is available", () => {
    expect(getStoreLoadErrorMessage(new Error("API недоступний"))).toBe(
      "API недоступний",
    );
  });

  it("uses a Ukrainian fallback for unknown errors", () => {
    expect(getStoreLoadErrorMessage(undefined)).toBe(
      "Не вдалося завантажити дані магазину.",
    );
  });
});
