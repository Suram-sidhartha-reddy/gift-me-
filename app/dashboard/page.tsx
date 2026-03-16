import { redirect } from "next/navigation";

import { DashboardShell } from "@/components/DashboardShell";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatWishlistItem } from "@/lib/wishlist";

export default async function DashboardPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  const items = await prisma.wishlistItem.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <DashboardShell
        initialItems={items.map(formatWishlistItem)}
        user={{
          name: user.name,
          username: user.username,
        }}
      />
    </div>
  );
}