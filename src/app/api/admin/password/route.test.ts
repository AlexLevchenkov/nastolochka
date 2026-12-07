import { beforeEach, describe, expect, it, vi } from "vitest";

const requireAdminMock = vi.hoisted(() => vi.fn());
const requireOwnerMock = vi.hoisted(() => vi.fn());
const findUniqueMock = vi.hoisted(() => vi.fn());
const transactionMock = vi.hoisted(() => vi.fn());
const updateMock = vi.hoisted(() => vi.fn());
const deleteManyMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  requireAdmin: requireAdminMock,
  requireOwner: requireOwnerMock,
  getAdminSession: async () => {
    const user = await requireAdminMock();
    return user ? { id: "session-id", user } : null;
  },
}));

vi.mock("@prisma-lib/client", () => ({
  prisma: {
    adminUser: {
      findUnique: findUniqueMock,
      update: updateMock,
    },
    adminSession: { deleteMany: deleteManyMock },
    $transaction: transactionMock,
  },
}));

vi.mock("@lib/auth/password", () => ({
  hashPassword: vi.fn(() => "hashed-password"),
}));

import { PATCH } from "./route";

describe("PATCH /api/admin/password", () => {
  beforeEach(() => {
    requireAdminMock.mockReset();
    requireOwnerMock.mockReset();
    findUniqueMock.mockReset();
    transactionMock.mockReset();
  });

  it("requires authentication", async () => {
    requireAdminMock.mockResolvedValue(null);
    const response = await PATCH(
      new Request("http://localhost/api/admin/password", {
        method: "PATCH",
        body: JSON.stringify({ password: "long-enough-password" }),
      }),
    );
    expect(response.status).toBe(401);
  });

  it("allows an owner to change another account password", async () => {
    requireAdminMock.mockResolvedValue({ id: 1, role: "owner" });
    requireOwnerMock.mockResolvedValue({ id: 1, role: "owner" });
    findUniqueMock.mockResolvedValue({ id: 2, active: true });
    transactionMock.mockResolvedValue([]);

    const response = await PATCH(
      new Request("http://localhost/api/admin/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: 2, password: "long-enough-password" }),
      }),
    );
    expect(response.status).toBe(200);
  });
});
