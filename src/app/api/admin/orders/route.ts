import { NextResponse } from "next/server";
import { prisma } from "@prisma-lib/client";
import { requireAdmin } from "@lib/auth/admin-auth";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json(
      { error: "Потрібна автентифікація." },
      { status: 401 },
    );
  }

  const orders = await prisma.customerOrder.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({
    orders: orders.map((order) => ({
      id: order.id,
      number: order.number,
      customerName: order.customerName,
      phone: order.phone,
      email: order.email,
      city: order.city,
      deliveryMethod: order.deliveryMethod,
      deliveryLabel: order.deliveryLabel,
      branch: order.branch,
      comment: order.comment,
      subtotal: order.subtotal,
      discount: order.discount,
      shipping: order.shipping,
      total: order.total,
      status: order.status,
      items: order.items.map((item) => ({
        id: item.id,
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    })),
  });
}
