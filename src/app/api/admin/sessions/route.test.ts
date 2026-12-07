import { beforeEach, describe, expect, it, vi } from "vitest";

const getAdminSessionMock = vi.hoisted(() => vi.fn());
const findManyMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  getAdminSession: getAdminSessionMock,
}));

vi.mock("@prisma-lib/client", () => ({
  prisma: {
    adminSession: { findMany: findManyMock },
  },
}));

import { GET } from "./route";

describe("GET /api/admin/sessions", () => {
  beforeEach(() => {
    getAdminSessionMock.mockReset();
    findManyMock.mockReset();
  });

  it("rejects unauthenticated requests", async () => {
    getAdminSessionMock.mockResolvedValue(null);
    const response = await GET(
      new Request("http://localhost/api/admin/sessions"),
    );
    expect(response.status).toBe(403);
  });

  it("returns active sessions for an owner", async () => {
    getAdminSessionMock.mockResolvedValue({
      id: "current-session",
      user: { id: 1, username: "owner", role: "owner", active: true },
    });
    findManyMock.mockResolvedValue([
      {
        id: "current-session",
        userId: 1,
        expiresAt: new Date("2030-01-01"),
        createdAt: new Date("2026-12-01"),
        user: { username: "owner", active: true },
      },
    ]);

    const response = await GET(
      new Request("http://localhost/api/admin/sessions"),
    );
    expect(response.status).toBe(200);
  });
});
