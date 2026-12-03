import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("admin password hashing", () => {
  it("verifies the original password", () => {
    const hash = hashPassword("long-random-password");

    expect(verifyPassword("long-random-password", hash)).toBe(true);
  });

  it("rejects a wrong password", () => {
    const hash = hashPassword("long-random-password");

    expect(verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("rejects an invalid encoded hash", () => {
    expect(verifyPassword("password", "invalid")).toBe(false);
  });
});
