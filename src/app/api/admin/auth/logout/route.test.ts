import { beforeEach, describe, expect, it, vi } from "vitest";

const revokeSessionMock = vi.hoisted(() => vi.fn());

vi.mock("@lib/auth/admin-auth", () => ({
  ADMIN_SESSION_COOKIE: "nastolochka_admin_session",
  revokeAdminSession: revokeSessionMock,
}));

import { POST } from "./route";

describe("POST /api/admin/auth/logout", () => {
  beforeEach(() => {
    revokeSessionMock.mockReset();
  });

  it("revokes the session and clears the cookie", async () => {
    revokeSessionMock.mockResolvedValue(undefined);

    const response = await POST(
      new Request("http://localhost/api/admin/auth/logout", {
        method: "POST",
      }),
    );

    expect(revokeSessionMock).toHaveBeenCalledOnce();
    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });

  it("returns 500 when session revocation fails", async () => {
    revokeSessionMock.mockRejectedValue(new Error("Database unavailable"));

    const response = await POST(
      new Request("http://localhost/api/admin/auth/logout", {
        method: "POST",
      }),
    );

    expect(response.status).toBe(500);
  });
});
