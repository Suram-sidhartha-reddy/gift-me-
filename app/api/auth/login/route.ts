import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { attachSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateUniqueUsername } from "@/lib/usernames";
import { emailLoginSchema, getValidationErrorMessage } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedBody = emailLoginSchema.parse(body);

    let user = await prisma.user.findUnique({
      where: {
        email: parsedBody.email,
      },
    });

    const isNewUser = !user;

    if (!user) {
      const username = await generateUniqueUsername(parsedBody.name);

      user = await prisma.user.create({
        data: {
          name: parsedBody.name,
          email: parsedBody.email,
          username,
        },
      });
    } else if (user.name !== parsedBody.name) {
      user = await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          name: parsedBody.name,
        },
      });
    }

    const response = NextResponse.json({
      success: true,
      message: isNewUser ? "Account created successfully." : "Logged in successfully.",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
      },
    });

    return attachSessionCookie(response, user.id);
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

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "An account with this email already exists.",
        },
        { status: 409 },
      );
    }

    if (error instanceof Error) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to log in right now.",
      },
      { status: 500 },
    );
  }
}