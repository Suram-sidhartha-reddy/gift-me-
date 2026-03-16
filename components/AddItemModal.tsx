"use client";

import { useEffect, useMemo, useState } from "react";

import type { PriorityValue, WishlistItemView } from "@/lib/wishlist";
import { priorityLabels, priorityOptions } from "@/lib/wishlist";

type AddItemModalProps = {
  isOpen: boolean;
  item?: WishlistItemView | null;
  onClose: () => void;
  onSaved: (item: WishlistItemView, mode: "created" | "updated") => void;
};

type FormState = {
  itemName: string;
  purchaseLink: string;
  priceRange: string;
  priority: PriorityValue;
};

const initialFormState: FormState = {
  itemName: "",
  purchaseLink: "",
  priceRange: "",
  priority: "medium",
};

export function AddItemModal({ isOpen, item, onClose, onSaved }: AddItemModalProps) {
  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isEditing = useMemo(() => Boolean(item), [item]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setErrorMessage(null);
    setFormState(
      item
        ? {
            itemName: item.itemName,
            purchaseLink: item.purchaseLink ?? "",
            priceRange: item.priceRange ?? "",
            priority: item.priority,
          }
        : initialFormState,
    );
  }, [isOpen, item]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSaving(true);
    setErrorMessage(null);

    try {
      const response = await fetch(item ? `/api/wishlist/${item.id}` : "/api/wishlist", {
        method: item ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formState),
      });

      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
        item?: WishlistItemView;
      };

      if (!response.ok || !payload.success || !payload.item) {
        throw new Error(payload.message || "Unable to save this item.");
      }

      onSaved(payload.item, item ? "updated" : "created");
      onClose();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Unable to save this item.");
    } finally {
      setIsSaving(false);
    }
  }

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-950">
              {isEditing ? "Edit wishlist item" : "Add wishlist item"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Add a gift idea with an optional link, price hint, and priority.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 hover:text-slate-950"
          >
            Close
          </button>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="itemName" className="mb-2 block text-sm font-medium text-slate-700">
              Item name
            </label>
            <input
              id="itemName"
              value={formState.itemName}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  itemName: event.target.value,
                }))
              }
              placeholder="Wireless earbuds"
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500"
              maxLength={120}
              required
            />
          </div>

          <div>
            <label
              htmlFor="purchaseLink"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Purchase link
            </label>
            <input
              id="purchaseLink"
              type="url"
              value={formState.purchaseLink}
              onChange={(event) =>
                setFormState((current) => ({
                  ...current,
                  purchaseLink: event.target.value,
                }))
              }
              placeholder="https://example.com/product"
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500"
              maxLength={300}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="priceRange" className="mb-2 block text-sm font-medium text-slate-700">
                Price range
              </label>
              <input
                id="priceRange"
                value={formState.priceRange}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    priceRange: event.target.value,
                  }))
                }
                placeholder="$50-$100"
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500"
                maxLength={60}
              />
            </div>

            <div>
              <label htmlFor="priority" className="mb-2 block text-sm font-medium text-slate-700">
                Priority
              </label>
              <select
                id="priority"
                value={formState.priority}
                onChange={(event) =>
                  setFormState((current) => ({
                    ...current,
                    priority: event.target.value as PriorityValue,
                  }))
                }
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500"
              >
                {priorityOptions.map((priority) => (
                  <option key={priority} value={priority}>
                    {priorityLabels[priority]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {errorMessage ? (
            <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {errorMessage}
            </p>
          ) : null}

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 hover:border-slate-400 hover:text-slate-950"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Saving..." : isEditing ? "Save changes" : "Add item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}