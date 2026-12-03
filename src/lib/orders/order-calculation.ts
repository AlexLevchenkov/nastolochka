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
  method: "post" | "pickup",
  postPrice: number,
  postFreeFrom: number,
): number {
  if (method === "pickup") {
    return 0;
  }
  return subtotal - discount >= postFreeFrom ? 0 : postPrice;
}
