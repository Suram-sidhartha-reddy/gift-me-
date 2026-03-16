"use client";

import { useState } from "react";

import { WishlistItemCard } from "@/components/WishlistItemCard";
import type { WishlistItemView } from "@/lib/wishlist";

type PublicWishlistProps = {
  initialItems: WishlistItemView[];
};

export function PublicWishlist({ initialItems }: PublicWishlistProps) {
  const [items, setItems] = useState(initialItems);
  const [message, setMessage] = useState<string | null>(null);

  function handleClaimed(itemId: string) {
    setItems((current) => current.filter((item) => item.id !== itemId));
    setMessage("Gift claimed successfully. This item is now hidden from other visitors.");
  }

  return (
    <section className="space-y-4">
      {message ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-slate-950">No wishlist items available</h2>
          <p className="mt-3 text-sm text-slate-600">
            Either this wishlist is still empty or every gift has already been claimed.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <WishlistItemCard
              key={item.id}
              item={item}
              mode="public"
              onClaimed={handleClaimed}
            />
          ))}
        </div>
      )}
    </section>
  );
}