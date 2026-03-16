import { redirect } from "next/navigation";

import { LoginForm } from "@/components/LoginForm";
import { getSessionUser } from "@/lib/auth";

export default async function LoginPage() {
  const user = await getSessionUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-72px)] w-full max-w-5xl items-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid w-full gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-3xl border border-slate-200 bg-slate-950 p-8 text-white shadow-sm lg:p-10">
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-200">
            Mock OTP auth
          </span>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight">Create your GiftMe profile</h1>
          <p className="mt-4 text-sm leading-7 text-slate-300">
            Enter your name and mobile number to sign up or sign in. For development, use the mock OTP <strong>123456</strong>.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-slate-300">
            <li>• Unique public username generated automatically</li>
            <li>• Private dashboard for managing wishlist items</li>
            <li>• Public profile for friends to claim gifts</li>
          </ul>
        </div>

        <LoginForm />
      </div>
    </div>
  );
}