import { Priority as PrismaPriority } from "@prisma/client";
import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { getSessionUser } from "@/lib/auth";
import { fetchLinkPreview } from "@/lib/linkPreview";
import { prisma } from "@/lib/prisma";
import { formatWishlistItem } from "@/lib/wishlist";
import { getValidationErrorMessage, wishlistItemSchema } from "@/lib/validation";

function unauthorizedResponse() {
  return NextResponse.json(
    {
      success: false,
      message: "Please sign in to continue.",
    },
    { status: 401 },
  );
}

export async function GET() {
  const user = await getSessionUser();

  if (!user) {
    return unauthorizedResponse();
  }

  const items = await prisma.wishlistItem.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return NextResponse.json({
    success: true,
    items: items.map(formatWishlistItem),
  });
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const parsedBody = wishlistItemSchema.parse(body);
    const preview = await fetchLinkPreview(parsedBody.purchaseLink ?? null);

    const item = await prisma.wishlistItem.create({
      data: {
        userId: user.id,
        itemName: parsedBody.itemName,
        purchaseLink: parsedBody.purchaseLink ?? null,
        priceRange: parsedBody.priceRange ?? null,
        previewTitle: preview.previewTitle,
        previewImage: preview.previewImage,
        previewPrice: preview.previewPrice,
        priority: parsedBody.priority.toUpperCase() as PrismaPriority,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Wishlist item added.",
        item: formatWishlistItem(item),
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: getValidationErrorMessage(error),
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to save this wishlist item.",
      },
      { status: 500 },
    );
  }
}