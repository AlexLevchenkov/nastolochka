// @vitest-environment jsdom

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { getStoreLoadErrorMessage } from "@database/errors";

const getSnapshotMock = vi.hoisted(() => vi.fn());

vi.mock("@database/client", () => ({
  storeDatabase: {
    getSnapshot: getSnapshotMock,
  },
}));

import { useStoreDatabase } from "./use-store-database";

const snapshot = {
  products: [],
  categories: [],
  settings: {
    storeName: "Nastolochka",
    slogan: "Місце гри",
    contactEmail: "hello@example.com",
    coverImprint: "woodland",
    sampleProductDescription: "Опис",
  },
  deliveryOptions: [],
  promotions: [],
};

afterEach(() => {
  getSnapshotMock.mockReset();
});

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

describe("useStoreDatabase", () => {
  it("moves from loading to success after snapshot loading", async () => {
    getSnapshotMock.mockResolvedValue(snapshot);

    const { result } = renderHook(() => useStoreDatabase());

    expect(result.current.status).toBe("loading");
    await waitFor(() => {
      expect(result.current.status).toBe("success");
    });
    expect(result.current.products).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it("moves to error after snapshot loading fails", async () => {
    getSnapshotMock.mockRejectedValue(new Error("База недоступна"));

    const { result } = renderHook(() => useStoreDatabase());

    await waitFor(() => {
      expect(result.current.status).toBe("error");
    });
    expect(result.current.error).toBe("База недоступна");
  });

  it("reloads successfully through manual refresh", async () => {
    getSnapshotMock
      .mockRejectedValueOnce(new Error("Перший запит"))
      .mockResolvedValueOnce(snapshot);

    const { result } = renderHook(() => useStoreDatabase());
    await waitFor(() => {
      expect(result.current.status).toBe("error");
    });

    await act(async () => {
      await result.current.refresh();
    });

    expect(result.current.status).toBe("success");
    expect(result.current.error).toBeNull();
  });

  it("does not update state after unmount", async () => {
    let resolveRequest!: (value: typeof snapshot) => void;
    getSnapshotMock.mockImplementation(
      () =>
        new Promise<typeof snapshot>((resolve) => {
          resolveRequest = resolve;
        }),
    );

    const { unmount } = renderHook(() => useStoreDatabase());
    unmount();
    await act(async () => {
      resolveRequest(snapshot);
      await Promise.resolve();
    });

    expect(getSnapshotMock).toHaveBeenCalledOnce();
  });
});
