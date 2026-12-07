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
    const session = await prisma.adminSession.findUnique({ where: { id } });
    if (!session) {
      return NextResponse.json({ error: "Сесію не знайдено." }, { status: 404 });
    }
    await prisma.adminSession.delete({ where: { id } });
    return NextResponse.json({ success: true });
  },
  "Недостатньо прав для керування сесіями.",
);
