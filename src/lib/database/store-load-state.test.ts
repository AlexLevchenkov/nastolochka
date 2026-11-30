import { describe, expect, it } from "vitest";

import {
  errorStoreState,
  loadingStoreState,
  successfulStoreState,
} from "./store-load-state";

describe("store load state", () => {
  it("starts in loading state", () => {
    expect(loadingStoreState<string>()).toEqual({
      status: "loading",
      data: null,
      error: null,
    });
  });

  it("moves to success state with snapshot data", () => {
    expect(successfulStoreState("snapshot")).toEqual({
      status: "success",
      data: "snapshot",
      error: null,
    });
  });

  it("moves to error state without stale data", () => {
    expect(errorStoreState<string>("API недоступний")).toEqual({
      status: "error",
      data: null,
      error: "API недоступний",
    });
  });
});
