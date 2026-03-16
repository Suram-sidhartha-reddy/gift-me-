import Link from "next/link";

import { getSessionUser } from "@/lib/auth";

const featureCards = [
  {
    title: "Create your wishlist",
    description: "Add the items you actually want with links, price hints, and priority.",
  },
  {
    title: "Share one profile link",
    description: "Your public page lives at /u/username so it is easy to send anywhere.",
  },
  {
    title: "Avoid duplicate gifts",
    description: "Friends can claim an item, and it disappears for the next visitor.",
  },
];

export default async function HomePage() {
  const user = await getSessionUser();

  return (
    <div className="mx-auto flex min-h-[calc(100vh-72px)] w-full max-w-6xl flex-col gap-12 px-4 py-10 sm:px-6 lg:px-8">
      <section className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:grid-cols-[1.2fr_0.8fr] lg:p-12">
        <div className="space-y-6">
          <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
            Simple public wishlists for real life gifting
          </span>
          <div className="space-y-4">
            <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
              Build a shareable wishlist in minutes.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-slate-600">
              GiftMe gives every user a clean public profile where friends can browse wishlist items and claim gifts before someone else does.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={user ? "/dashboard" : "/login"}
              className="inline-flex items-center justify-center rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
            >
              {user ? "Open dashboard" : "Get started"}
            </Link>
            <Link
              href={user ? `/u/${user.username}` : "/login"}
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:border-slate-400 hover:text-slate-950"
            >
              {user ? "View my public page" : "See how it works"}
            </Link>
          </div>
        </div>

        <div className="rounded-3xl bg-slate-950 p-6 text-slate-50 shadow-sm">
          <div className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">Public profile</p>
                <p className="mt-1 text-xl font-semibold">giftme.com/u/jordan</p>
              </div>
              <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-300">
                Live
              </span>
            </div>
            <div className="space-y-3">
              <div className="rounded-2xl bg-white/10 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">Noise-cancelling headphones</p>
                    <p className="mt-1 text-sm text-slate-300">Priority: High · Budget: $150-$250</p>
                  </div>
                  <span className="rounded-full bg-rose-400/20 px-2.5 py-1 text-xs font-medium text-rose-200">
                    Not claimed
                  </span>
                </div>
              </div>
              <div className="rounded-2xl bg-white/10 p-4 opacity-70">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">Coffee subscription</p>
                    <p className="mt-1 text-sm text-slate-300">Priority: Medium</p>
                  </div>
                  <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-xs font-medium text-emerald-200">
                    Claimed
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {featureCards.map((card) => (
          <div key={card.title} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-950">{card.title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{card.description}</p>
          </div>
        ))}
      </section>
    </div>
  );
}