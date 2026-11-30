import { beforeEach, describe, expect, it, vi } from "vitest";

const getSnapshotMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/database/store-repository", () => ({
  storeRepository: {
    getSnapshot: getSnapshotMock,
  },
}));

import { GET } from "./route";

describe("GET /api/store", () => {
  beforeEach(() => {
    getSnapshotMock.mockReset();
  });

  it("returns the store snapshot", async () => {
    getSnapshotMock.mockResolvedValue({ products: [], categories: [] });

    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      products: [],
      categories: [],
    });
  });

  it("returns an API error with status 500", async () => {
    getSnapshotMock.mockRejectedValue(new Error("Database unavailable"));

    const response = await GET();

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: "Database unavailable",
    });
  });

  it("uses a fallback API error for unknown failures", async () => {
    getSnapshotMock.mockRejectedValue("unknown");

    const response = await GET();

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      error: "Не вдалося завантажити дані магазину.",
    });
  });
});
