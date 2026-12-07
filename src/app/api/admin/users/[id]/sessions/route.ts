import { NextResponse } from "next/server";
import { prisma } from "@prisma-lib/client";
import { withOwner } from "@lib/auth/admin-route-guards";

export const DELETE = withOwner(
  async (
    _request,
    _auth,
    context: { params: Promise<{ id: string }> },
  ) => {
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
  },
  "Недостатньо прав для керування сесіями.",
);
