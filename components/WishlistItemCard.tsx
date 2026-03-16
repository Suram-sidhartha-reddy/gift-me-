"use client";

import { useState } from "react";

import type { WishlistItemView } from "@/lib/wishlist";
import { priorityLabels } from "@/lib/wishlist";

type WishlistItemCardProps = {
  item: WishlistItemView;
  mode: "dashboard" | "public";
  onEdit?: (item: WishlistItemView) => void;
  onDelete?: (id: string) => void;
  onClaimed?: (id: string) => void;
};

const priorityClasses = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-amber-100 text-amber-800",
  high: "bg-rose-100 text-rose-700",
};

export function WishlistItemCard({
  item,
  mode,
  onEdit,
  onDelete,
  onClaimed,
}: WishlistItemCardProps) {
  const [isClaiming, setIsClaiming] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const hasPreview = Boolean(item.previewTitle || item.previewImage || item.previewPrice);

  async function handleClaim() {
    if (isClaiming) {
      return;
    }

    setIsClaiming(true);
    setFeedback(null);

    try {
      const response = await fetch(`/api/claim/${item.id}`, {
        method: "POST",
      });
      const payload = (await response.json()) as { message?: string; success?: boolean };

      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Unable to claim this gift.");
      }

      setFeedback(payload.message || "Gift claimed.");
      onClaimed?.(item.id);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Unable to claim this gift.");
    } finally {
      setIsClaiming(false);
    }
  }

  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-950">{item.itemName}</h3>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide">
              <span className={`rounded-full px-2.5 py-1 ${priorityClasses[item.priority]}`}>
                {priorityLabels[item.priority]} priority
              </span>
              {mode === "dashboard" && item.claimed ? (
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-700">
                  Claimed
                </span>
              ) : null}
            </div>
          </div>

          {mode === "dashboard" ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit?.(item)}
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 hover:text-slate-950"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(item.id)}
                className="rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:border-rose-300 hover:bg-rose-50"
              >
                Delete
              </button>
            </div>
          ) : null}
        </div>

        {(item.priceRange || item.purchaseLink) && (
          <div className="space-y-2 text-sm text-slate-600">
            {item.priceRange ? <p>Budget: {item.priceRange}</p> : null}
            {item.purchaseLink ? (
              <a
                href={item.purchaseLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex font-medium text-slate-950 underline decoration-slate-300 underline-offset-4 hover:decoration-slate-700"
              >
                Open purchase link
              </a>
            ) : null}
          </div>
        )}

        {hasPreview ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            {item.previewImage ? (
              // Product preview images come from user-provided third-party links and are rendered directly.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={item.previewImage}
                alt={item.previewTitle || item.itemName}
                className="h-40 w-full object-cover"
                loading="lazy"
              />
            ) : null}
            <div className="space-y-1 p-4">
              <p className="line-clamp-2 text-sm font-semibold text-slate-900">
                {item.previewTitle || item.itemName}
              </p>
              {item.previewPrice ? (
                <p className="text-sm font-medium text-emerald-700">{item.previewPrice}</p>
              ) : null}
            </div>
          </div>
        ) : null}

        {mode === "public" ? (
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleClaim}
              disabled={isClaiming}
              className="inline-flex w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isClaiming ? "Claiming..." : "I’ll gift this"}
            </button>
            {feedback ? <p className="text-sm text-slate-600">{feedback}</p> : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}