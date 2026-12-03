import "server-only";

import { randomBytes, createHash, randomUUID } from "node:crypto";
import { prisma } from "@prisma-lib/client";

export const ADMIN_SESSION_COOKIE = "nastolochka_admin_session";
export const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function readSessionToken(cookieHeader: string | null): string | null {
  if (!cookieHeader) {
    return null;
  }
  const cookie = cookieHeader
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${ADMIN_SESSION_COOKIE}=`));
  if (!cookie) {
    return null;
  }
  try {
    return decodeURIComponent(cookie.slice(cookie.indexOf("=") + 1));
  } catch {
    return null;
  }
}

export async function getAdminSession(request: Request) {
  const token = readSessionToken(request.headers.get("cookie"));
  if (!token) {
    return null;
  }

  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });
  if (!session || session.expiresAt <= new Date() || !session.user.active) {
    if (session) {
      await prisma.adminSession.deleteMany({
        where: { id: session.id },
      });
    }
    return null;
  }
  return session;
}

export async function requireAdmin(request: Request) {
  const session = await getAdminSession(request);
  return session?.user ?? null;
}

export async function requireOwner(request: Request) {
  const user = await requireAdmin(request);
  if (!user || user.role !== "owner") {
    return null;
  }
  return user;
}

export async function createAdminSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  await prisma.adminSession.create({
    data: {
      id: randomUUID(),
      tokenHash: hashToken(token),
      userId,
      expiresAt: new Date(Date.now() + ADMIN_SESSION_TTL_MS),
    },
  });
  return token;
}

export async function revokeAdminSession(request: Request): Promise<void> {
  const token = readSessionToken(request.headers.get("cookie"));
  if (!token) {
    return;
  }
  await prisma.adminSession.deleteMany({
    where: { tokenHash: hashToken(token) },
  });
}
