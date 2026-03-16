import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { prisma } from "@/lib/prisma";
import {
  authRequestSchema,
  getValidationErrorMessage,
  normalizePhone,
} from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedBody = authRequestSchema.parse(body);
    const phone = normalizePhone(parsedBody.phone);
    const existingUser = await prisma.user.findUnique({
      where: {
        phone,
      },
      select: {
        id: true,
      },
    });

    return NextResponse.json({
      success: true,
      accountExists: Boolean(existingUser),
      normalizedPhone: phone,
      otpHint: "123456",
      message: existingUser
        ? "Welcome back. Enter the mock OTP to sign in."
        : "Mock OTP sent. Enter 123456 to finish creating your account.",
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
        message: "Unable to send OTP right now.",
      },
      { status: 500 },
    );
  }
}