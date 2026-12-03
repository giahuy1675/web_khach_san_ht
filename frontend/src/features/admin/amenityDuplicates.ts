import type { ManagedAmenity } from "./types";

export function hasDuplicateAmenity(
  amenities: ManagedAmenity[],
  category: string,
  name: string,
  editingId?: number,
): boolean {
  const categoryKey = category.trim().toLowerCase();
  const nameKey = name.trim().toLowerCase();
  if (!categoryKey || !nameKey) return false;

  return amenities.some((item) =>
    item.id !== editingId
    && item.category.trim().toLowerCase() === categoryKey
    && item.name.trim().toLowerCase() === nameKey,
  );
}
