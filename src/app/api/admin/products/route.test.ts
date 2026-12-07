import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAdminMock = vi.hoisted(() => vi.fn());
const getAdminProductsMock = vi.hoisted(() => vi.fn());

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
  },
}));

import { GET } from "./route";

describe("GET /api/admin/products", () => {
  beforeEach(() => {
    requireAdminMock.mockReset();
    getAdminProductsMock.mockReset();
  });

  it("requires authentication", async () => {
    requireAdminMock.mockResolvedValue(null);

    const response = await GET(
      new Request("http://localhost/api/admin/products"),
    );

    expect(response.status).toBe(401);
    expect(getAdminProductsMock).not.toHaveBeenCalled();
  });

  it("returns unpublished products to an administrator", async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: "owner" });
    getAdminProductsMock.mockResolvedValue([
      {
        id: 15,
        name: "Чернетка",
        categories: [],
        primaryCategory: null,
        price: 990,
        color: "#d7ded1",
        ink: "#284f45",
        isPublished: false,
      },
    ]);

    const response = await GET(
      new Request("http://localhost/api/admin/products"),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      products: [{ name: "Чернетка", isPublished: false }],
    });
  });
});
