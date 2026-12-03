import { beforeEach, describe, expect, it, vi } from "vitest";

const findUniqueMock = vi.hoisted(() => vi.fn());
const createSessionMock = vi.hoisted(() => vi.fn());

vi.mock("@prisma-lib/client", () => ({
  prisma: {
    adminUser: { findUnique: findUniqueMock },
  },
}));

vi.mock("@lib/auth/admin-auth", () => ({
  ADMIN_SESSION_COOKIE: "nastolochka_admin_session",
  ADMIN_SESSION_TTL_MS: 28800000,
  createAdminSession: createSessionMock,
}));

vi.mock("@lib/auth/password", () => ({
  verifyPassword: vi.fn(
    (password: string, hash: string) =>
      password === "correct-password" && hash === "stored-hash",
  ),
}));

import { POST } from "./route";

describe("POST /api/admin/auth/login", () => {
  beforeEach(() => {
    findUniqueMock.mockReset();
    createSessionMock.mockReset();
  });

  it("returns 400 for missing credentials", async () => {
    const response = await POST(
      new Request("http://localhost/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: "", password: "" }),
      }),
    );

    expect(response.status).toBe(400);
  });

  it("rejects invalid credentials generically", async () => {
    findUniqueMock.mockResolvedValue({
      id: 1,
      username: "admin",
      passwordHash: "stored-hash",
      active: true,
    });

    const response = await POST(
      new Request("http://localhost/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "admin",
          password: "wrong-password",
        }),
      }),
    );

    expect(response.status).toBe(401);
  });

  it("creates a session and secure HttpOnly cookie", async () => {
    findUniqueMock.mockResolvedValue({
      id: 1,
      username: "admin",
      passwordHash: "stored-hash",
      active: true,
    });
    createSessionMock.mockResolvedValue("session-token");

    const response = await POST(
      new Request("http://localhost/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "admin",
          password: "correct-password",
        }),
      }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("HttpOnly");
    expect(response.headers.get("set-cookie")?.toLowerCase()).toContain(
      "samesite=lax",
    );
  });
});
