import { NextResponse } from "next/server";
import { getAdminSession } from "./admin-auth";

type AdminSession = NonNullable<Awaited<ReturnType<typeof getAdminSession>>>;

export type AdminRouteAuth = {
  user: AdminSession["user"];
  session: AdminSession;
};

type AdminRouteHandler<Args extends unknown[]> = (
  request: Request,
  auth: AdminRouteAuth,
  ...args: Args
) => Response | Promise<Response>;

export function withAdmin<Args extends unknown[]>(
  handler: AdminRouteHandler<Args>,
) {
  return async (request: Request, ...args: Args): Promise<Response> => {
    const session = await getAdminSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Потрібна автентифікація." },
        { status: 401 },
      );
    }

    return handler(
      request,
      { user: session.user, session },
      ...args,
    );
  };
}

export function withOwner<Args extends unknown[]>(
  handler: AdminRouteHandler<Args>,
  forbiddenMessage: string,
) {
  return async (request: Request, ...args: Args): Promise<Response> => {
    const session = await getAdminSession(request);
    if (!session || session.user.role !== "owner") {
      return NextResponse.json(
        { error: forbiddenMessage },
        { status: 403 },
      );
    }

    return handler(
      request,
      { user: session.user, session },
      ...args,
    );
  };
}
