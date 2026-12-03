import { NextResponse } from "next/server";
import { prisma } from "@prisma-lib/client";
import { hashPassword } from "@lib/auth/password";
import { isValidAdminPassword } from "@lib/auth/password-policy";
import { requireAdmin, requireOwner } from "@lib/auth/admin-auth";

export async function PATCH(request: Request) {
  const currentUser = await requireAdmin(request);
  if (!currentUser) {
    return NextResponse.json(
      { error: "Потрібна автентифікація." },
      { status: 401 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Невірний формат запиту." }, { status: 400 });
  }
  if (typeof payload !== "object" || payload === null) {
    return NextResponse.json({ error: "Невірний формат запиту." }, { status: 400 });
  }
  const password =
    typeof Reflect.get(payload, "password") === "string"
      ? Reflect.get(payload, "password") as string
      : "";
  const userId =
    typeof Reflect.get(payload, "userId") === "number"
      ? Reflect.get(payload, "userId") as number
      : currentUser.id;

  if (!isValidAdminPassword(password)) {
    return NextResponse.json(
      { error: "Пароль має містити щонайменше 12 символів." },
      { status: 400 },
    );
  }
  if (userId !== currentUser.id) {
    const owner = await requireOwner(request);
    if (!owner) {
      return NextResponse.json(
        { error: "Недостатньо прав для зміни чужого пароля." },
        { status: 403 },
      );
    }
  }

  const target = await prisma.adminUser.findUnique({ where: { id: userId } });
  if (!target) {
    return NextResponse.json({ error: "Акаунт не знайдено." }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.adminUser.update({
      where: { id: userId },
      data: { passwordHash: hashPassword(password) },
    }),
    prisma.adminSession.deleteMany({ where: { userId } }),
  ]);

  return NextResponse.json({
    success: true,
    revokedSessions: true,
    changedOwnPassword: userId === currentUser.id,
  });
}
