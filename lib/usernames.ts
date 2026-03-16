import { prisma } from "@/lib/prisma";

function slugifyName(value: string): string {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);

  return slug || "gift-user";
}

export async function generateUniqueUsername(name: string): Promise<string> {
  const baseUsername = slugifyName(name);

  const existingUsers = await prisma.user.findMany({
    where: {
      username: {
        startsWith: baseUsername,
      },
    },
    select: {
      username: true,
    },
  });

  const existingUsernames = new Set(existingUsers.map((user) => user.username));

  if (!existingUsernames.has(baseUsername)) {
    return baseUsername;
  }

  for (let index = 1; index <= 9999; index += 1) {
    const candidate = `${baseUsername}-${index}`;

    if (!existingUsernames.has(candidate)) {
      return candidate;
    }
  }

  return `${baseUsername}-${Date.now()}`;
}