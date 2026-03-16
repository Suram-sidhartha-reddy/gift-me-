import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { formatWishlistItem } from "@/lib/wishlist";

type ClaimRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(_request: Request, context: ClaimRouteContext) {
  const { id } = await context.params;

  const result = await prisma.wishlistItem.updateMany({
    where: {
      id,
      claimed: false,
    },
    data: {
      claimed: true,
    },
  });

  if (result.count === 0) {
    return NextResponse.json(
      {
        success: false,
        message: "This item has already been claimed.",
      },
      { status: 409 },
    );
  }

  const item = await prisma.wishlistItem.findUnique({
    where: {
      id,
    },
  });

  if (!item) {
    return NextResponse.json(
      {
        success: false,
        message: "Wishlist item not found.",
      },
      { status: 404 },
    );
  }

  return NextResponse.json({
    success: true,
    message: "You claimed this gift.",
    item: formatWishlistItem(item),
  });
}