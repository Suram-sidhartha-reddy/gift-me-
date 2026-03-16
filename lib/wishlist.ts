export const priorityOptions = ["low", "medium", "high"] as const;

export type PriorityValue = (typeof priorityOptions)[number];

export type WishlistItemView = {
  id: string;
  itemName: string;
  purchaseLink: string | null;
  priceRange: string | null;
  previewTitle: string | null;
  previewImage: string | null;
  previewPrice: string | null;
  priority: PriorityValue;
  claimed: boolean;
  createdAt: string;
};

export const priorityLabels: Record<PriorityValue, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

export function normalizePriority(priority: string): PriorityValue {
  if (priority === "LOW" || priority === "low") {
    return "low";
  }

  if (priority === "HIGH" || priority === "high") {
    return "high";
  }

  return "medium";
}

export function formatWishlistItem(item: {
  id: string;
  itemName: string;
  purchaseLink: string | null;
  priceRange: string | null;
  previewTitle: string | null;
  previewImage: string | null;
  previewPrice: string | null;
  priority: string;
  claimed: boolean;
  createdAt: Date | string;
}): WishlistItemView {
  return {
    id: item.id,
    itemName: item.itemName,
    purchaseLink: item.purchaseLink,
    priceRange: item.priceRange,
    previewTitle: item.previewTitle,
    previewImage: item.previewImage,
    previewPrice: item.previewPrice,
    priority: normalizePriority(item.priority),
    claimed: item.claimed,
    createdAt:
      typeof item.createdAt === "string"
        ? item.createdAt
        : item.createdAt.toISOString(),
  };
}