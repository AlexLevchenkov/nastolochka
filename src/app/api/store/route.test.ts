import { beforeEach, describe, expect, it, vi } from "vitest";

const getSnapshotMock = vi.hoisted(() => vi.fn());

vi.mock("@database/store-repository", () => ({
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
    const snapshot = {
      products: [],
      categories: [],
      settings: {
        storeName: "Настолочка",
        slogan: "Місце гри",
        contactEmail: "hello@example.com",
        coverImprint: "woodland",
        sampleProductDescription: "Опис",
      },
      deliveryOptions: [],
      promotions: [],
    };
    getSnapshotMock.mockResolvedValue(snapshot);

    const response = await GET();

    expect(response.status).toBe(200);
    const payload = await response.json();
    expect(payload).toEqual(snapshot);
    expect(payload).not.toHaveProperty("orders");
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
