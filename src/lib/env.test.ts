import { describe, expect, it } from "vitest";
import { z } from "zod";

describe("environment defaults", () => {
  it("accepts a fixed Sanity API date", () => {
    const schema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

    expect(schema.parse("2026-12-07")).toBe("2026-12-07");
  });

  it("rejects a malformed Sanity API date", () => {
    const schema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

    expect(() => schema.parse("latest")).toThrow();
  });
});
