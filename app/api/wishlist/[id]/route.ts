import { Priority as PrismaPriority } from "@prisma/client";
import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { getSessionUser } from "@/lib/auth";
import { fetchLinkPreview } from "@/lib/linkPreview";
import { prisma } from "@/lib/prisma";
import { formatWishlistItem } from "@/lib/wishlist";
import { getValidationErrorMessage, wishlistItemSchema } from "@/lib/validation";

type ItemRouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function unauthorizedResponse() {
  return NextResponse.json(
    {
      success: false,
      message: "Please sign in to continue.",
    },
    { status: 401 },
  );
}

async function findOwnedItem(itemId: string, userId: string) {
  return prisma.wishlistItem.findFirst({
    where: {
      id: itemId,
      userId,
    },
  });
}

export async function PUT(request: Request, context: ItemRouteContext) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return unauthorizedResponse();
    }

    const { id } = await context.params;
    const existingItem = await findOwnedItem(id, user.id);

    if (!existingItem) {
      return NextResponse.json(
        {
          success: false,
          message: "Wishlist item not found.",
        },
        { status: 404 },
      );
    }

    const body = await request.json();
    const parsedBody = wishlistItemSchema.parse(body);
    const preview = await fetchLinkPreview(parsedBody.purchaseLink ?? null);

    const item = await prisma.wishlistItem.update({
      where: {
        id,
      },
      data: {
        itemName: parsedBody.itemName,
        purchaseLink: parsedBody.purchaseLink ?? null,
        priceRange: parsedBody.priceRange ?? null,
        previewTitle: preview.previewTitle,
        previewImage: preview.previewImage,
        previewPrice: preview.previewPrice,
        priority: parsedBody.priority.toUpperCase() as PrismaPriority,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Wishlist item updated.",
      item: formatWishlistItem(item),
    });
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
        message: "Unable to update this wishlist item.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: ItemRouteContext) {
  const user = await getSessionUser();

  if (!user) {
    return unauthorizedResponse();
  }

  const { id } = await context.params;
  const existingItem = await findOwnedItem(id, user.id);

  if (!existingItem) {
    return NextResponse.json(
      {
        success: false,
        message: "Wishlist item not found.",
      },
      { status: 404 },
    );
  }

  await prisma.wishlistItem.delete({
    where: {
      id,
    },
  });

  return NextResponse.json({
    success: true,
    message: "Wishlist item deleted.",
  });
}