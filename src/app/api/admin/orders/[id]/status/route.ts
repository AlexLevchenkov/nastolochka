import { NextResponse } from "next/server";
import { prisma } from "@prisma-lib/client";
import { withAdmin } from "@lib/auth/admin-route-guards";

const allowedStatuses = ["Нове", "В обробці", "Відправлено", "Виконано"] as const;

export const PATCH = withAdmin(
  async (
    request,
    _auth,
    context: { params: Promise<{ id: string }> },
  ) => {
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
    const status =
      typeof payload === "object" && payload !== null
        ? Reflect.get(payload, "status")
        : undefined;
    if (typeof status !== "string" ||
        !allowedStatuses.includes(status as (typeof allowedStatuses)[number])) {
      return NextResponse.json({ error: "Невірний статус замовлення." }, { status: 400 });
    }

    const order = await prisma.customerOrder.findUnique({ where: { id: parsedId } });
    if (!order) {
      return NextResponse.json({ error: "Замовлення не знайдено." }, { status: 404 });
    }
    const updated = await prisma.customerOrder.update({
      where: { id: parsedId },
      data: { status },
    });
    return NextResponse.json({
      order: {
        id: updated.id,
        number: updated.number,
        status: updated.status,
        updatedAt: updated.updatedAt,
      },
    });
  },
);
