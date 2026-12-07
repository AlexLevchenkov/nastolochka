import { NextResponse } from "next/server";
import { prisma } from "@prisma-lib/client";
import { withAdmin } from "@lib/auth/admin-route-guards";

export const GET = withAdmin(async () => {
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
});
