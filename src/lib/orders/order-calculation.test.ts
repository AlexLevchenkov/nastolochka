import { describe, expect, it } from "vitest";
import {
  calculateOrderDiscount,
  calculateOrderShipping,
  calculateOrderSubtotal,
} from "./order-calculation";

describe("order calculation", () => {
  it("calculates subtotal from server product prices", () => {
    expect(
      calculateOrderSubtotal(
        [{ productId: 1, quantity: 2 }],
        [{ id: 1, price: 1890 }],
      ),
    ).toBe(3780);
  });

  it("calculates promotion discount", () => {
    expect(calculateOrderDiscount(3780, 10)).toBe(378);
  });

  it("calculates post shipping and free-shipping threshold", () => {
    expect(
      calculateOrderShipping(3780, 378, { price: 90, freeFrom: 3000 }),
    ).toBe(0);
    expect(
      calculateOrderShipping(1890, 0, { price: 90, freeFrom: 3000 }),
    ).toBe(90);
  });

  it("does not charge shipping for pickup", () => {
    expect(calculateOrderShipping(1890, 0, { price: 0 })).toBe(0);
  });
});
