"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Toast } from "@/components/Toast";

type FeedbackState = {
  type: "success" | "error";
  message: string;
} | null;

export function LoginForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [toast, setToast] = useState<FeedbackState>(null);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email }),
      });
      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
      };

      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Unable to log in.");
      }

      const successFeedback = {
        type: "success",
        message: payload.message || "Logged in successfully.",
      } as const;
      setFeedback(successFeedback);
      setToast(successFeedback);

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      const errorFeedback = {
        type: "error",
        message: error instanceof Error ? error.message : "Unable to log in.",
      } as const;
      setFeedback(errorFeedback);
      setToast(errorFeedback);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
          Sign up or log in
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Enter your name and email to continue.
        </p>
      </div>

      {feedback ? (
        <div
          className={`mt-6 rounded-2xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      <form className="mt-6 space-y-4" onSubmit={handleLogin}>
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-medium text-slate-700">
            Name
          </label>
          <input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="John Doe"
            className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500"
            maxLength={50}
            required
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="john@example.com"
            className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500"
            maxLength={120}
            required
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Logging in..." : "Continue"}
        </button>
      </form>
      {toast ? <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /> : null}
    </div>
  );
}