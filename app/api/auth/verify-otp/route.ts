import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { attachSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateUniqueUsername } from "@/lib/usernames";
import {
  authVerifySchema,
  getValidationErrorMessage,
  normalizePhone,
} from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedBody = authVerifySchema.parse(body);
    const phone = normalizePhone(parsedBody.phone);

    if (parsedBody.otp !== "123456") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid OTP. Use 123456 for local development.",
        },
        { status: 400 },
      );
    }

    let user = await prisma.user.findUnique({
      where: {
        phone,
      },
    });

    const isNewUser = !user;

    if (!user) {
      const username = await generateUniqueUsername(parsedBody.name);

      user = await prisma.user.create({
        data: {
          name: parsedBody.name,
          phone,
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
      message: isNewUser
        ? "Account created successfully."
        : "Signed in successfully.",
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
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

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify OTP right now.",
      },
      { status: 500 },
    );
  }
}