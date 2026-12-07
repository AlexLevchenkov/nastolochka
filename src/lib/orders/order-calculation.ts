import type { DeliveryOption } from "@store/types";

export type OrderItemTotal = {
  productId: number;
  quantity: number;
};

export type ProductPrice = {
  id: number;
  price: number;
};

export function calculateOrderSubtotal(
  items: OrderItemTotal[],
  products: ProductPrice[],
): number {
  return items.reduce((total, item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    return total + (product?.price ?? 0) * item.quantity;
  }, 0);
}

export function calculateOrderDiscount(
  subtotal: number,
  discountPercent: number,
): number {
  return Math.round((subtotal * discountPercent) / 100);
}

export function calculateOrderShipping(
  subtotal: number,
  discount: number,
  deliveryOption: Pick<DeliveryOption, "price" | "freeFrom">,
): number {
  return deliveryOption.freeFrom !== undefined &&
    subtotal - discount >= deliveryOption.freeFrom
    ? 0
    : deliveryOption.price;
}
