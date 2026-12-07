import { NextResponse } from "next/server";
import { prisma } from "@prisma-lib/client";
import { withAdmin } from "@lib/auth/admin-route-guards";

export const GET = withAdmin(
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

    const order = await prisma.customerOrder.findUnique({
      where: { id: parsedId },
      include: { items: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Замовлення не знайдено." }, { status: 404 });
    }
    return NextResponse.json({ order });
  },
);
