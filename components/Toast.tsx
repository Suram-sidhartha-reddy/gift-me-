"use client";

import { useEffect } from "react";

type ToastProps = {
  message: string;
  type: "success" | "error";
  onClose: () => void;
};

export function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 3500);

    return () => {
      window.clearTimeout(timer);
    };
  }, [onClose]);

  return (
    <div
      className={`fixed right-4 top-4 z-50 w-full max-w-sm rounded-2xl border px-4 py-3 text-sm shadow-lg sm:right-6 ${
        type === "success"
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-rose-200 bg-rose-50 text-rose-700"
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-3">
        <p>{message}</p>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md px-1.5 text-xs font-medium opacity-80 hover:opacity-100"
        >
          Close
        </button>
      </div>
    </div>
  );
}