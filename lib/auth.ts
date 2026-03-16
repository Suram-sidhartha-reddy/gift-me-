import "server-only";

import crypto from "node:crypto";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE_NAME = "giftme_session";

type SessionPayload = {
  userId: string;
  exp: number;
};

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "giftme-dev-secret-change-me";
}

function encodeBase64Url(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

function decodeBase64Url(value: string): string {
  return Buffer.from(value, "base64url").toString("utf8");
}

function createSignature(value: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(value)
    .digest("base64url");
}

function createSessionPayload(userId: string): SessionPayload {
  return {
    userId,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 30,
  };
}

function getCookieOptions(expiresAt: Date) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: true,
    path: "/",
    expires: expiresAt,
  };
}

export function createSessionToken(userId: string): {
  token: string;
  expiresAt: Date;
} {
  const payload = createSessionPayload(userId);
  const encodedPayload = encodeBase64Url(JSON.stringify(payload));
  const signature = createSignature(encodedPayload);

  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: new Date(payload.exp),
  };
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) {
    return null;
  }

  const parts = token.split(".");

  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, signature] = parts;

  if (!encodedPayload || !signature) {
    return null;
  }

  let providedSignature: Buffer;
  let expectedSignature: Buffer;

  try {
    providedSignature = Buffer.from(signature, "base64url");
    expectedSignature = Buffer.from(createSignature(encodedPayload), "base64url");
  } catch {
    return null;
  }

  if (providedSignature.length !== expectedSignature.length) {
    return null;
  }

  if (!crypto.timingSafeEqual(providedSignature, expectedSignature)) {
    return null;
  }

  try {
    const payload = JSON.parse(decodeBase64Url(encodedPayload)) as SessionPayload;

    if (!payload.userId || payload.exp < Date.now()) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);

  if (!payload) {
    return null;
  }

  try {
    return await prisma.user.findUnique({
      where: {
        id: payload.userId,
      },
    });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Session lookup failed. Check DATABASE_URL and database status.", error);
    }

    return null;
  }
}

export function attachSessionCookie(response: NextResponse, userId: string): NextResponse {
  const { token, expiresAt } = createSessionToken(userId);

  response.cookies.set(SESSION_COOKIE_NAME, token, getCookieOptions(expiresAt));

  return response;
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    ...getCookieOptions(new Date(0)),
    maxAge: 0,
  });

  return response;
}