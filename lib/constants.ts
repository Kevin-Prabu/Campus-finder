export const ITEM_TYPES = ["LOST", "FOUND"] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

export const ITEM_CATEGORIES = [
  "Electronics",
  "ID Cards & Wallets",
  "Bottles & Accessories",
  "Books & Notes",
  "Other",
] as const;
export type ItemCategory = (typeof ITEM_CATEGORIES)[number];

export const ITEM_STATUSES = ["ACTIVE", "RESOLVED"] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export interface CampusItem {
  id: string;
  type: ItemType;
  title: string;
  category: ItemCategory | string;
  location: string;
  description: string;
  contactInfo: string;
  photoUrl: string | null;
  status: ItemStatus;
  createdAt: string;
}

export function formatRelativeTime(isoDate: string | Date): string {
  const date = typeof isoDate === "string" ? new Date(isoDate) : isoDate;
  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.max(0, Math.floor(diffMs / 1000));

  if (diffSec < 60) return "just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
