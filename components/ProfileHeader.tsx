type ProfileHeaderProps = {
  name: string;
  username: string;
  itemCount: number;
};

export function ProfileHeader({ name, username, itemCount }: ProfileHeaderProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">
            Public wishlist
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            {name}
          </h1>
          <p className="mt-2 text-sm text-slate-600">@{username}</p>
        </div>

        <div className="rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-700">
          {itemCount === 1 ? "1 item available" : `${itemCount} items available`}
        </div>
      </div>
    </section>
  );
}