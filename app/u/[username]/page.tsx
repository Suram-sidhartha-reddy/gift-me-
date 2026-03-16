import { notFound } from "next/navigation";

import { ProfileHeader } from "@/components/ProfileHeader";
import { PublicWishlist } from "@/components/PublicWishlist";
import { prisma } from "@/lib/prisma";
import { formatWishlistItem } from "@/lib/wishlist";

type ProfilePageProps = {
  params: Promise<{
    username: string;
  }>;
};

export default async function PublicProfilePage({ params }: ProfilePageProps) {
  const { username } = await params;

  const user = await prisma.user.findUnique({
    where: {
      username,
    },
    include: {
      wishlistItems: {
        where: {
          claimed: false,
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!user) {
    notFound();
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <ProfileHeader
        itemCount={user.wishlistItems.length}
        name={user.name}
        username={user.username}
      />
      <PublicWishlist initialItems={user.wishlistItems.map(formatWishlistItem)} />
    </div>
  );
}