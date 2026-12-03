import { NextResponse } from "next/server";
import { prisma } from "@prisma-lib/client";
import { hashPassword } from "@lib/auth/password";
import { isValidAdminPassword } from "@lib/auth/password-policy";
import { isAdminRole } from "@lib/auth/admin-role";
import { requireOwner } from "@lib/auth/admin-auth";

export async function GET(request: Request) {
  const owner = await requireOwner(request);
  if (!owner) {
    return NextResponse.json(
      { error: "Недостатньо прав для керування акаунтами." },
      { status: 403 },
    );
  }
  const users = await prisma.adminUser.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      username: true,
      role: true,
      active: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  const owner = await requireOwner(request);
  if (!owner) {
    return NextResponse.json(
      { error: "Недостатньо прав для керування акаунтами." },
      { status: 403 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Невірний формат запиту." }, { status: 400 });
  }
  const username =
    typeof payload === "object" && payload !== null &&
    typeof Reflect.get(payload, "username") === "string"
      ? (Reflect.get(payload, "username") as string).trim()
      : "";
  const password =
    typeof payload === "object" && payload !== null &&
    typeof Reflect.get(payload, "password") === "string"
      ? Reflect.get(payload, "password") as string
      : "";
  const role =
    typeof payload === "object" && payload !== null
      ? Reflect.get(payload, "role")
      : undefined;

  if (!username || !isValidAdminPassword(password) || !isAdminRole(role)) {
    return NextResponse.json(
      { error: "Перевірте ім’я користувача, пароль і роль." },
      { status: 400 },
    );
  }
  if (await prisma.adminUser.findUnique({ where: { username } })) {
    return NextResponse.json(
      { error: "Акаунт з таким ім’ям уже існує." },
      { status: 400 },
    );
  }

  try {
    const user = await prisma.adminUser.create({
      data: {
        username,
        passwordHash: hashPassword(password),
        role,
        active: true,
      },
      select: {
        id: true,
        username: true,
        role: true,
        active: true,
        createdAt: true,
      },
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Не вдалося створити акаунт." },
      { status: 500 },
    );
  }
}
