import { beforeEach, describe, expect, it, vi } from "vitest";

const getAdminSessionMock = vi.hoisted(() => vi.fn());

vi.mock("./admin-auth", () => ({
  getAdminSession: getAdminSessionMock,
}));

import {
  type AdminRouteAuth,
  withAdmin,
  withOwner,
} from "./admin-route-guards";

const request = new Request("http://localhost/api/admin/resource");

function session(role: "admin" | "owner") {
  return {
    id: "session-id",
    user: {
      id: 1,
      username: "operator",
      role,
      active: true,
    },
  };
}

describe("admin route guards", () => {
  beforeEach(() => {
    getAdminSessionMock.mockReset();
  });

  it("returns 401 without a session and does not run the handler", async () => {
    getAdminSessionMock.mockResolvedValue(null);
    const handler = vi.fn();

    const response = await withAdmin(handler)(request);

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      error: "Потрібна автентифікація.",
    });
    expect(handler).not.toHaveBeenCalled();
  });

  it("passes the authenticated identity and dynamic context once", async () => {
    const adminSession = session("admin");
    getAdminSessionMock.mockResolvedValue(adminSession);
    const handler = vi.fn(
      async (
        _request: Request,
        _auth: AdminRouteAuth,
        context: { params: Promise<{ id: string }> },
      ) => Response.json({ id: (await context.params).id }),
    );
    const context = { params: Promise.resolve({ id: "42" }) };

    const response = await withAdmin(handler)(request, context);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ id: "42" });
    expect(handler).toHaveBeenCalledWith(
      request,
      { user: adminSession.user, session: adminSession },
      context,
    );
    expect(getAdminSessionMock).toHaveBeenCalledOnce();
  });

  it("returns the route-specific 403 response for non-owners", async () => {
    getAdminSessionMock.mockResolvedValue(session("admin"));
    const handler = vi.fn();

    const response = await withOwner(handler, "Відмовлено.")(request);

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({ error: "Відмовлено." });
    expect(handler).not.toHaveBeenCalled();
  });

  it("passes owner identity and session to owner handlers", async () => {
    const ownerSession = session("owner");
    getAdminSessionMock.mockResolvedValue(ownerSession);
    const handler = vi.fn(
      async (_request: Request, auth: AdminRouteAuth) =>
        Response.json({ username: auth.user.username }),
    );

    const response = await withOwner(handler, "Відмовлено.")(request);

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ username: "operator" });
    expect(getAdminSessionMock).toHaveBeenCalledOnce();
  });
});
