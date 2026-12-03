import { NextResponse } from "next/server";
import { prisma } from "@prisma-lib/client";
import { verifyPassword } from "@lib/auth/password";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_MS,
  createAdminSession,
} from "@lib/auth/admin-auth";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Невірний формат запиту." },
      { status: 400 },
    );
  }

  if (
    typeof payload !== "object" ||
    payload === null ||
    typeof Reflect.get(payload, "username") !== "string" ||
    typeof Reflect.get(payload, "password") !== "string"
  ) {
    return NextResponse.json(
      { error: "Введіть ім’я користувача та пароль." },
      { status: 400 },
    );
  }

  const username = (Reflect.get(payload, "username") as string).trim();
  const password = Reflect.get(payload, "password") as string;
  if (!username || !password) {
    return NextResponse.json(
      { error: "Введіть ім’я користувача та пароль." },
      { status: 400 },
    );
  }

  try {
    const user = await prisma.adminUser.findUnique({ where: { username } });
    if (!user?.active || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Невірне ім’я користувача або пароль." },
        { status: 401 },
      );
    }

    const token = await createAdminSession(user.id);
    const response = NextResponse.json({
      user: { id: user.id, username: user.username },
    });
    response.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ADMIN_SESSION_TTL_MS / 1000,
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Не вдалося створити сесію." },
      { status: 500 },
    );
  }
}
