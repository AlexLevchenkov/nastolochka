import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAdminMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  requireAdmin: requireAdminMock,
  getAdminSession: async () => {
    const user = await requireAdminMock();
    return user ? { id: "session-id", user } : null;
  },
}));

vi.mock("@database/store-repository", () => ({
  storeRepository: {
    saveSettings: vi.fn(),
  },
}));

import { PUT } from "./route";

describe("PUT /api/store/settings", () => {
  beforeEach(() => {
    requireAdminMock.mockReset();
  });

  it("rejects an unauthenticated request", async () => {
    requireAdminMock.mockResolvedValue(null);

    const response = await PUT(
      new Request("http://localhost/api/store/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: {} }),
      }),
    );

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      error: "Потрібна автентифікація.",
    });
  });
});
