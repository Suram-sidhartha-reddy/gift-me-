"use client";

import { useMemo, useState } from "react";

import { AddItemModal } from "@/components/AddItemModal";
import { Toast } from "@/components/Toast";
import { WishlistItemCard } from "@/components/WishlistItemCard";
import type { WishlistItemView } from "@/lib/wishlist";

type DashboardShellProps = {
  user: {
    name: string;
    username: string;
  };
  initialItems: WishlistItemView[];
};

type FeedbackState = {
  type: "success" | "error";
  message: string;
} | null;

function sortItems(items: WishlistItemView[]) {
  return [...items].sort((left, right) => {
    if (left.claimed !== right.claimed) {
      return Number(left.claimed) - Number(right.claimed);
    }

    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  });
}

export function DashboardShell({ user, initialItems }: DashboardShellProps) {
  const [items, setItems] = useState<WishlistItemView[]>(sortItems(initialItems));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<WishlistItemView | null>(null);
  const [toast, setToast] = useState<FeedbackState>(null);
  const [isSharing, setIsSharing] = useState(false);

  const publicProfilePath = `/u/${user.username}`;

  const stats = useMemo(
    () => ({
      total: items.length,
      available: items.filter((item) => !item.claimed).length,
      claimed: items.filter((item) => item.claimed).length,
    }),
    [items],
  );

  function showToast(type: "success" | "error", message: string) {
    setToast({ type, message });
  }

  function openCreateModal() {
    setSelectedItem(null);
    setIsModalOpen(true);
  }

  function openEditModal(item: WishlistItemView) {
    setSelectedItem(item);
    setIsModalOpen(true);
  }

  function handleSavedItem(item: WishlistItemView, mode: "created" | "updated") {
    setItems((current) => {
      const withoutPrevious = current.filter((currentItem) => currentItem.id !== item.id);

      return sortItems([item, ...withoutPrevious]);
    });
    showToast("success", mode === "created" ? "Wishlist item added." : "Wishlist item updated.");
  }

  async function handleDelete(itemId: string) {
    const confirmed = window.confirm("Delete this wishlist item?");

    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/wishlist/${itemId}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as { success?: boolean; message?: string };

      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Unable to delete this item.");
      }

      setItems((current) => current.filter((item) => item.id !== itemId));
      showToast("success", payload.message || "Wishlist item deleted.");
    } catch (error) {
      showToast("error", error instanceof Error ? error.message : "Unable to delete this item.");
    }
  }

  async function copyProfileLink() {
    try {
      const origin = window.location.origin;
      await navigator.clipboard.writeText(`${origin}${publicProfilePath}`);
      showToast("success", "Public profile link copied.");
    } catch {
      showToast("error", "Unable to copy your profile link.");
    }
  }

  async function shareOnWhatsApp() {
    if (isSharing) {
      return;
    }

    setIsSharing(true);

    try {
      const profileUrl = `${window.location.origin}${publicProfilePath}`;
      const message = `Check my gift wishlist 🎁\n${profileUrl}`;
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      showToast("success", "Opened WhatsApp share.");
    } catch {
      showToast("error", "Unable to open WhatsApp share.");
    } finally {
      setIsSharing(false);
    }
  }

  return (
    <>
      <div className="space-y-6">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
                Dashboard
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
                Welcome back, {user.name}
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Your public wishlist lives at <span className="font-medium text-slate-950">{publicProfilePath}</span>.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={copyProfileLink}
                className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:border-slate-400 hover:text-slate-950"
              >
                Copy profile link
              </button>
              <button
                type="button"
                onClick={shareOnWhatsApp}
                disabled={isSharing}
                className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:border-slate-400 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSharing ? "Opening..." : "Share on WhatsApp"}
              </button>
              <button
                type="button"
                onClick={openCreateModal}
                className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Add item
              </button>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-100 p-4">
              <p className="text-sm text-slate-500">Total items</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{stats.total}</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-4">
              <p className="text-sm text-emerald-700">Available to claim</p>
              <p className="mt-2 text-2xl font-semibold text-emerald-900">{stats.available}</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-4">
              <p className="text-sm text-amber-700">Already claimed</p>
              <p className="mt-2 text-2xl font-semibold text-amber-900">{stats.claimed}</p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          {items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
              <h2 className="text-xl font-semibold text-slate-950">Your wishlist is empty</h2>
              <p className="mt-3 text-sm text-slate-600">
                Add your first item so you can start sharing your public profile with friends.
              </p>
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-6 rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Add your first item
              </button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((item) => (
                <WishlistItemCard
                  key={item.id}
                  item={item}
                  mode="dashboard"
                  onDelete={handleDelete}
                  onEdit={openEditModal}
                />
              ))}
            </div>
          )}
        </section>
      </div>

      <AddItemModal
        isOpen={isModalOpen}
        item={selectedItem}
        onClose={() => setIsModalOpen(false)}
        onSaved={handleSavedItem}
      />
      {toast ? <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /> : null}
    </>
  );
}