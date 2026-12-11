import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAdminMock = vi.hoisted(() => vi.fn());
const getAdminProductsMock = vi.hoisted(() => vi.fn());
const updateProductPublicationMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  requireAdmin: requireAdminMock,
  getAdminSession: async () => {
    const user = await requireAdminMock();
    return user ? { id: "session-id", user } : null;
  },
}));

vi.mock("@database/store-repository", () => ({
  storeRepository: {
    getAdminProducts: getAdminProductsMock,
    updateProductPublication: updateProductPublicationMock,
  },
}));

import { StoreEntityNotFoundError } from "@database/store-errors";
import { GET, PATCH } from "./route";

describe("/api/admin/products", () => {
  beforeEach(() => {
    requireAdminMock.mockReset();
    getAdminProductsMock.mockReset();
    updateProductPublicationMock.mockReset();
  });

  it("requires authentication to list products", async () => {
    requireAdminMock.mockResolvedValue(null);

    const response = await GET(
      new Request("http://localhost/api/admin/products"),
    );

    expect(response.status).toBe(401);
    expect(getAdminProductsMock).not.toHaveBeenCalled();
  });

  it("returns unpublished products and their full details to an administrator", async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: "owner" });
    getAdminProductsMock.mockResolvedValue([
      {
        id: 15,
        name: "Чернетка",
        subtitle: "Короткий опис",
        categories: [],
        primaryCategory: null,
        price: 990,
        oldPrice: 1200,
        color: "#d7ded1",
        ink: "#284f45",
        art: "forest",
        minPlayers: 2,
        maxPlayers: 8,
        duration: "30",
        age: "8+",
        badge: "Новинка",
        isPublished: false,
      },
    ]);

    const response = await GET(
      new Request("http://localhost/api/admin/products"),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      products: [
        {
          name: "Чернетка",
          subtitle: "Короткий опис",
          minPlayers: 2,
          maxPlayers: 8,
          isPublished: false,
        },
      ],
    });
  });

  it("updates publication for a validated set of products", async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: "owner" });

    const response = await PATCH(
      new Request("http://localhost/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [1, 2], isPublished: true }),
      }),
    );

    expect(response.status).toBe(200);
    expect(updateProductPublicationMock).toHaveBeenCalledWith([1, 2], true);
  });

  it("rejects malformed or empty product selections", async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: "owner" });

    const response = await PATCH(
      new Request("http://localhost/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [], isPublished: true }),
      }),
    );

    expect(response.status).toBe(400);
    expect(updateProductPublicationMock).not.toHaveBeenCalled();
  });

  it("requires authentication for bulk publication changes", async () => {
    requireAdminMock.mockResolvedValue(null);

    const response = await PATCH(
      new Request("http://localhost/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [1], isPublished: true }),
      }),
    );

    expect(response.status).toBe(401);
    expect(updateProductPublicationMock).not.toHaveBeenCalled();
  });

  it("reports when a selected product no longer exists", async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: "owner" });
    updateProductPublicationMock.mockRejectedValue(
      new StoreEntityNotFoundError("Не всі вибрані товари знайдено."),
    );

    const response = await PATCH(
      new Request("http://localhost/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [1, 2], isPublished: true }),
      }),
    );

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({
      error: "Не всі вибрані товари знайдено.",
    });
  });
});
