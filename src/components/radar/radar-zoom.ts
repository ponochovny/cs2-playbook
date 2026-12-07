export const RADAR_ZOOM_MIN = 0.75;
export const RADAR_ZOOM_MAX = 3;

export function clampRadarZoom(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(RADAR_ZOOM_MAX, Math.max(RADAR_ZOOM_MIN, value));
}
