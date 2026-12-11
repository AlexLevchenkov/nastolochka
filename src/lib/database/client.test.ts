import { afterEach, describe, expect, it, vi } from "vitest";

import { storeDatabase } from "./client";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("storeDatabase", () => {
  it("loads the store snapshot without browser caching", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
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
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const snapshot = await storeDatabase.getSnapshot();

    expect(snapshot.products).toEqual([]);
    expect(fetchMock).toHaveBeenCalledWith("/api/store", { cache: "no-store" });
  });

  it("creates a product through POST", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 15,
          name: "Нова гра",
          subtitle: "Опис",
          categories: ["Сімейні", "Для двох"],
          primaryCategory: "Сімейні",
          price: 990,
          color: "#d7ded1",
          ink: "#284f45",
          art: "forest",
          minPlayers: 2,
          maxPlayers: 4,
          duration: "30",
          age: "8+",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    const product = await storeDatabase.saveProduct({
      id: 15,
      name: "Нова гра",
      categories: ["Сімейні", "Для двох"],
      primaryCategory: "Сімейні",
      subtitle: "Опис",
      price: 990,
      color: "#d7ded1",
      ink: "#284f45",
      art: "forest",
      minPlayers: 2,
      maxPlayers: 4,
      duration: "30",
      age: "8+",
      isPublished: false,
    });
    expect(product.id).toBe(15);
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/store/products",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("loads all admin products without caching", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ products: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(storeDatabase.getAdminProducts()).resolves.toEqual([]);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/products",
      { cache: "no-store" },
    );
  });

  it("sends a bulk publication update to the protected admin endpoint", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await storeDatabase.updateProductPublication([1, 2], false);

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/products",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ ids: [1, 2], isPublished: false }),
      }),
    );
  });

  it("loads protected checkout configuration without caching", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ deliveryOptions: [], promotions: [] }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await storeDatabase.getCheckoutConfiguration();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/admin/checkout-config",
      { cache: "no-store" },
    );
  });

  it("URL-encodes category names for deletion", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await storeDatabase.deleteCategory("Для двох");

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/store/categories/%D0%94%D0%BB%D1%8F%20%D0%B4%D0%B2%D0%BE%D1%85",
      { method: "DELETE" },
    );
  });

  it("throws an API error message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "Категорія зайнята." }), {
          status: 409,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(storeDatabase.deleteCategory("Сімейні")).rejects.toThrow(
      "Категорія зайнята.",
    );
  });

  it("uses a fallback error when an API response has no error field", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({}), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );

    await expect(storeDatabase.getSnapshot()).rejects.toThrow(
      "Database request failed.",
    );
  });
});
