import { beforeEach, describe, expect, it, vi } from "vitest";

const requireOwnerMock = vi.hoisted(() => vi.fn());
const findUniqueMock = vi.hoisted(() => vi.fn());
const findManyMock = vi.hoisted(() => vi.fn());
const createMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  requireOwner: requireOwnerMock,
  getAdminSession: async () => {
    const user = await requireOwnerMock();
    return user ? { id: "session-id", user } : null;
  },
}));

vi.mock("@prisma-lib/client", () => ({
  prisma: {
    adminUser: {
      findUnique: findUniqueMock,
      findMany: findManyMock,
      create: createMock,
    },
  },
}));

vi.mock("@lib/auth/password", () => ({
  hashPassword: vi.fn(() => "hashed-password"),
}));

import { GET, POST } from "./route";

describe("admin user API", () => {
  beforeEach(() => {
    requireOwnerMock.mockReset();
    findUniqueMock.mockReset();
    findManyMock.mockReset();
    createMock.mockReset();
  });

  it("rejects non-owner account listing", async () => {
    requireOwnerMock.mockResolvedValue(null);
    const response = await GET(
      new Request("http://localhost/api/admin/users"),
    );
    expect(response.status).toBe(403);
  });

  it("creates an admin account", async () => {
    requireOwnerMock.mockResolvedValue({ id: 1, role: "owner" });
    findUniqueMock.mockResolvedValue(null);
    createMock.mockResolvedValue({
      id: 2,
      username: "operator",
      role: "admin",
      active: true,
      createdAt: new Date(),
    });

    const response = await POST(
      new Request("http://localhost/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "operator",
          password: "long-enough-password",
          role: "admin",
        }),
      }),
    );
    expect(response.status).toBe(201);
  });

  it("rejects a duplicate username", async () => {
    requireOwnerMock.mockResolvedValue({ id: 1, role: "owner" });
    findUniqueMock.mockResolvedValue({ id: 2, username: "operator" });

    const response = await POST(
      new Request("http://localhost/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "operator",
          password: "long-enough-password",
          role: "admin",
        }),
      }),
    );
    expect(response.status).toBe(400);
  });
});
