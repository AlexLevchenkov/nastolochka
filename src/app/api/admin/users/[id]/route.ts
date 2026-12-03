import { NextResponse } from "next/server";
import { prisma } from "@prisma-lib/client";
import { isAdminRole } from "@lib/auth/admin-role";
import { requireOwner } from "@lib/auth/admin-auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const owner = await requireOwner(request);
  if (!owner) {
    return NextResponse.json(
      { error: "Недостатньо прав для керування акаунтами." },
      { status: 403 },
    );
  }
  const { id } = await context.params;
  const parsedId = Number(id);
  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    return NextResponse.json({ error: "Невірний ідентифікатор." }, { status: 400 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Невірний формат запиту." }, { status: 400 });
  }
  const role =
    typeof payload === "object" && payload !== null
      ? Reflect.get(payload, "role")
      : undefined;
  if (!isAdminRole(role)) {
    return NextResponse.json({ error: "Невірна роль." }, { status: 400 });
  }

  const user = await prisma.adminUser.findUnique({ where: { id: parsedId } });
  if (!user) {
    return NextResponse.json({ error: "Акаунт не знайдено." }, { status: 404 });
  }
  if (user.role === "owner" && role === "admin") {
    const ownerCount = await prisma.adminUser.count({
      where: { role: "owner", active: true },
    });
    if (ownerCount <= 1) {
      return NextResponse.json(
        { error: "Неможливо понизити останнього owner." },
        { status: 409 },
      );
    }
  }

  const updated = await prisma.adminUser.update({
    where: { id: parsedId },
    data: { role },
    select: { id: true, username: true, role: true, active: true, updatedAt: true },
  });
  return NextResponse.json({ user: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const owner = await requireOwner(request);
  if (!owner) {
    return NextResponse.json(
      { error: "Недостатньо прав для керування акаунтами." },
      { status: 403 },
    );
  }
  const { id } = await context.params;
  const parsedId = Number(id);
  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    return NextResponse.json({ error: "Невірний ідентифікатор." }, { status: 400 });
  }

  const user = await prisma.adminUser.findUnique({ where: { id: parsedId } });
  if (!user) {
    return NextResponse.json({ error: "Акаунт не знайдено." }, { status: 404 });
  }
  if (user.role === "owner") {
    const ownerCount = await prisma.adminUser.count({
      where: { role: "owner", active: true },
    });
    if (ownerCount <= 1) {
      return NextResponse.json(
        { error: "Неможливо деактивувати останнього owner." },
        { status: 409 },
      );
    }
  }

  await prisma.$transaction([
    prisma.adminSession.deleteMany({ where: { userId: parsedId } }),
    prisma.adminUser.update({
      where: { id: parsedId },
      data: { active: false },
    }),
  ]);
  return NextResponse.json({ success: true });
}
