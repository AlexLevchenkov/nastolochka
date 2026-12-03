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
  const session = await prisma.adminSession.findUnique({ where: { id } });
  if (!session) {
    return NextResponse.json({ error: "Сесію не знайдено." }, { status: 404 });
  }
  await prisma.adminSession.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
