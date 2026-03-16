"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type FormStep = "request" | "verify";

type FeedbackState = {
  type: "success" | "error";
  message: string;
} | null;

export function LoginForm() {
  const router = useRouter();

  const [step, setStep] = useState<FormStep>("request");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  async function handleRequestOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, phone }),
      });
      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
        normalizedPhone?: string;
      };

      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Unable to send OTP.");
      }

      if (payload.normalizedPhone) {
        setPhone(payload.normalizedPhone);
      }

      setStep("verify");
      setFeedback({
        type: "success",
        message: payload.message || "Mock OTP sent.",
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to send OTP.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleVerifyOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, phone, otp }),
      });
      const payload = (await response.json()) as { success?: boolean; message?: string };

      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Unable to verify OTP.");
      }

      setFeedback({
        type: "success",
        message: payload.message || "Signed in successfully.",
      });
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error instanceof Error ? error.message : "Unable to verify OTP.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950">
            {step === "request" ? "Sign up or log in" : "Verify OTP"}
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {step === "request"
              ? "Enter your details to receive the mock OTP."
              : "Use 123456 to complete the flow in development."}
          </p>
        </div>
        {step === "verify" ? (
          <button
            type="button"
            onClick={() => {
              setStep("request");
              setOtp("");
              setFeedback(null);
            }}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:border-slate-400 hover:text-slate-950"
          >
            Edit
          </button>
        ) : null}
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

      {step === "request" ? (
        <form className="mt-6 space-y-4" onSubmit={handleRequestOtp}>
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
            <label htmlFor="phone" className="mb-2 block text-sm font-medium text-slate-700">
              Mobile number
            </label>
            <input
              id="phone"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+1 555 123 4567"
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500"
              maxLength={20}
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Sending OTP..." : "Send OTP"}
          </button>
        </form>
      ) : (
        <form className="mt-6 space-y-4" onSubmit={handleVerifyOtp}>
          <div className="rounded-2xl bg-slate-100 p-4 text-sm text-slate-700">
            <p>
              <span className="font-medium">Name:</span> {name}
            </p>
            <p className="mt-1">
              <span className="font-medium">Phone:</span> {phone}
            </p>
          </div>

          <div>
            <label htmlFor="otp" className="mb-2 block text-sm font-medium text-slate-700">
              OTP code
            </label>
            <input
              id="otp"
              value={otp}
              onChange={(event) => setOtp(event.target.value)}
              placeholder="123456"
              inputMode="numeric"
              pattern="[0-9]{6}"
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-slate-500"
              maxLength={6}
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
      )}
    </div>
  );
}