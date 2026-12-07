import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAdminMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  requireAdmin: requireAdminMock,
  getAdminSession: async () => {
    const user = await requireAdminMock();
    return user ? { id: "session-id", user } : null;
  },
}));

import { GET } from "./route";

describe("GET /api/admin/auth/me", () => {
  beforeEach(() => {
    requireAdminMock.mockReset();
  });

  it("returns the authenticated user", async () => {
    requireAdminMock.mockResolvedValue({
      id: 1,
      username: "admin",
    });

    const response = await GET(
      new Request("http://localhost/api/admin/auth/me"),
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      user: { id: 1, username: "admin" },
    });
  });

  it("returns 401 without an authenticated session", async () => {
    requireAdminMock.mockResolvedValue(null);

    const response = await GET(
      new Request("http://localhost/api/admin/auth/me"),
    );

    expect(response.status).toBe(401);
  });
});
