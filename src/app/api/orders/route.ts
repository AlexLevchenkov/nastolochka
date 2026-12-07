import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@prisma-lib/client";
import {
  calculateOrderDiscount,
  calculateOrderShipping,
  calculateOrderSubtotal,
} from "@lib/orders/order-calculation";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validText(value: unknown, min: number, max: number): value is string {
  return typeof value === "string" &&
    value.trim().length >= min &&
    value.trim().length <= max;
}

function generateOrderNumber(): string {
  const suffix = randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase();
  return `NS-${suffix}`;
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Невірний формат запиту." }, { status: 400 });
  }
  if (!isObject(payload)) {
    return NextResponse.json({ error: "Невірний формат замовлення." }, { status: 400 });
  }

  const idempotencyKey = payload.idempotencyKey;
  const customerName = payload.customerName;
  const phone = payload.phone;
  const email = payload.email;
  const city = payload.city;
  const deliveryMethod = payload.deliveryMethod;
  const branch = payload.branch;
  const comment = payload.comment;
  const promotionCode = payload.promotionCode;
  const items = payload.items;

  if (
    !validText(idempotencyKey, 8, 128) ||
    !validText(customerName, 2, 120) ||
    !validText(phone, 10, 120) ||
    !validText(email, 2, 120) ||
    !validText(city, 2, 120) ||
    (deliveryMethod !== "post" && deliveryMethod !== "pickup") ||
    !Array.isArray(items) ||
    items.length === 0 ||
    items.length > 100 ||
    (deliveryMethod === "post" && !validText(branch, 2, 150)) ||
    (comment !== undefined && !validText(comment, 0, 500))
  ) {
    return NextResponse.json(
      { error: "Перевірте контактні дані та склад кошика." },
      { status: 400 },
    );
  }

  const normalizedItems: Array<{ productId: number; quantity: number }> = [];
  for (const item of items) {
    if (!isObject(item)) {
      return NextResponse.json({ error: "Невірний склад кошика." }, { status: 400 });
    }
    const productId = item.productId;
    const quantity = item.quantity;
    if (
      typeof productId !== "number" ||
      !Number.isInteger(productId) ||
      typeof quantity !== "number" ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) {
      return NextResponse.json({ error: "Невірна кількість товару." }, { status: 400 });
    }
    normalizedItems.push({ productId, quantity });
  }

  try {
    const existing = await prisma.customerOrder.findUnique({
      where: { idempotencyKey: idempotencyKey.trim() },
      include: { items: true },
    });
    if (existing) {
      return NextResponse.json({
        number: existing.number,
        total: existing.total,
        status: existing.status,
      }, { status: 200 });
    }

    const productRecords = await prisma.product.findMany({
      where: {
        id: { in: normalizedItems.map((item) => item.productId) },
        isPublished: true,
      },
    });
    if (productRecords.length !== new Set(normalizedItems.map((item) => item.productId)).size) {
      return NextResponse.json(
        { error: "Один або кілька товарів більше не доступні." },
        { status: 400 },
      );
    }

    const delivery = await prisma.deliveryOption.findUnique({
      where: { id: deliveryMethod },
    });
    if (!delivery || !delivery.enabled) {
      return NextResponse.json(
        { error: "Обраний спосіб доставки більше недоступний." },
        { status: 400 },
      );
    }

    const promotion =
      typeof promotionCode === "string"
        ? await prisma.promotion.findUnique({
            where: { code: promotionCode.trim().toUpperCase() },
          })
        : null;
    const subtotal = calculateOrderSubtotal(normalizedItems, productRecords);
    const discountPercent =
      promotion?.enabled === true ? promotion.discountPercent : 0;
    const discount = calculateOrderDiscount(subtotal, discountPercent);
    const shipping = calculateOrderShipping(
      subtotal,
      discount,
      {
        price: delivery.price,
        freeFrom: delivery.freeFrom ?? undefined,
      },
    );
    const total = subtotal - discount + shipping;

    const order = await prisma.customerOrder.create({
      data: {
        number: generateOrderNumber(),
        idempotencyKey: idempotencyKey.trim(),
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        city: city.trim(),
        deliveryMethod,
        deliveryLabel: delivery.label,
        branch: deliveryMethod === "post" ? String(branch).trim() : null,
        comment:
          typeof comment === "string" && comment.trim().length > 0
            ? comment.trim()
            : null,
        subtotal,
        discount,
        shipping,
        total,
        status: "Нове",
        items: {
          create: normalizedItems.map((item) => {
            const product = productRecords.find((record) => record.id === item.productId);
            if (!product) {
              throw new Error("Товар не знайдено.");
            }
            return {
              productId: product.id,
              name: product.name,
              price: product.price,
              quantity: item.quantity,
            };
          }),
        },
      },
    });

    return NextResponse.json({
      number: order.number,
      total: order.total,
      status: order.status,
    }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Не вдалося створити замовлення." },
      { status: 500 },
    );
  }
}
