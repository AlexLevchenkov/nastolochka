import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  revokeAdminSession,
} from "@lib/auth/admin-auth";

export async function POST(request: Request) {
  try {
    await revokeAdminSession(request);
    const response = NextResponse.json({ success: true });
    response.cookies.set(ADMIN_SESSION_COOKIE, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Не вдалося завершити сеанс." },
      { status: 500 },
    );
  }
}
