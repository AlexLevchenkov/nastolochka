import { describe, expect, it } from "vitest";
import { isValidAdminPassword } from "./password-policy";

describe("admin password policy", () => {
  it("accepts passwords with at least 12 characters", () => {
    expect(isValidAdminPassword("long-password")).toBe(true);
  });

  it("rejects passwords shorter than 12 characters", () => {
    expect(isValidAdminPassword("short")).toBe(false);
  });
});
