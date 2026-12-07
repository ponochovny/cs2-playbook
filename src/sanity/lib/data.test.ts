import { describe, expect, it } from "vitest";

import { normalizeOptionalArray, normalizeOptionalPoint } from "./normalize";
import { getSafeVideoEmbedUrl } from "./video";

describe("Sanity data normalization", () => {
  it("normalizes missing arrays", () => {
    expect(normalizeOptionalArray(undefined)).toEqual([]);
    expect(normalizeOptionalArray(null)).toEqual([]);
    expect(normalizeOptionalArray(["best"])).toEqual(["best"]);
  });

  it("accepts normalized radar points", () => {
    expect(normalizeOptionalPoint({ x: 0.25, y: 0.75 })).toEqual({
      x: 0.25,
      y: 0.75,
    });
  });

  it("rejects out-of-bounds radar points", () => {
    expect(normalizeOptionalPoint({ x: -0.1, y: 0.5 })).toBeNull();
    expect(normalizeOptionalPoint({ x: 1.1, y: 0.5 })).toBeNull();
  });
});

describe("video URL safety", () => {
  it("creates YouTube embed URLs", () => {
    expect(getSafeVideoEmbedUrl("https://youtu.be/abc123")).toBe(
      "https://www.youtube-nocookie.com/embed/abc123",
    );
  });

  it("rejects arbitrary hosts", () => {
    expect(getSafeVideoEmbedUrl("https://example.com/video")).toBeNull();
  });

  it("creates Vimeo embed URLs", () => {
    expect(getSafeVideoEmbedUrl("https://vimeo.com/123456")).toBe(
      "https://player.vimeo.com/video/123456",
    );
  });
});
