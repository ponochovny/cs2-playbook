import { describe, expect, it } from "vitest";

import {
  RADAR_ZOOM_MAX,
  RADAR_ZOOM_MIN,
  clampRadarZoom,
} from "./radar-zoom";

describe("clampRadarZoom", () => {
  it("keeps zoom within the supported range", () => {
    expect(clampRadarZoom(0.1)).toBe(RADAR_ZOOM_MIN);
    expect(clampRadarZoom(4)).toBe(RADAR_ZOOM_MAX);
  });

  it("returns the default for a non-finite value", () => {
    expect(clampRadarZoom(Number.NaN)).toBe(1);
  });
});
