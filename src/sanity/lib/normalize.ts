export function normalizeOptionalArray<T>(value: T[] | null | undefined): T[] {
  return Array.isArray(value) ? value : [];
}

export function normalizeOptionalPoint(
  value: { x: number; y: number } | null | undefined,
): { x: number; y: number } | null {
  if (!value) return null;
  if (!Number.isFinite(value.x) || !Number.isFinite(value.y)) return null;
  if (value.x < 0 || value.x > 1 || value.y < 0 || value.y > 1) return null;
  return { x: value.x, y: value.y };
}
