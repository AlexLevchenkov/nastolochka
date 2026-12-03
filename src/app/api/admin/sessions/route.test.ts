import { beforeEach, describe, expect, it, vi } from "vitest";

const requireOwnerMock = vi.hoisted(() => vi.fn());
const getAdminSessionMock = vi.hoisted(() => vi.fn());
const findManyMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  requireOwner: requireOwnerMock,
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
    requireOwnerMock.mockReset();
    getAdminSessionMock.mockReset();
    findManyMock.mockReset();
  });

  it("rejects non-owner requests", async () => {
    requireOwnerMock.mockResolvedValue(null);
    const response = await GET(
      new Request("http://localhost/api/admin/sessions"),
    );
    expect(response.status).toBe(403);
  });

  it("returns active sessions for an owner", async () => {
    requireOwnerMock.mockResolvedValue({ id: 1, role: "owner" });
    getAdminSessionMock.mockResolvedValue({ id: "current-session" });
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
