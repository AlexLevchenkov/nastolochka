import { NextResponse } from "next/server";
import { prisma } from "@prisma-lib/client";
import { requireOwner } from "@lib/auth/admin-auth";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const owner = await requireOwner(request);
  if (!owner) {
    return NextResponse.json(
      { error: "Недостатньо прав для керування сесіями." },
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
  await prisma.adminSession.deleteMany({ where: { userId: parsedId } });
  return NextResponse.json({ success: true });
}
