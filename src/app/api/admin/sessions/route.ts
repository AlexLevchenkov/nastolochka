import { NextResponse } from "next/server";
import { prisma } from "@prisma-lib/client";
import { getAdminSession, requireOwner } from "@lib/auth/admin-auth";

export async function GET(request: Request) {
  const owner = await requireOwner(request);
  if (!owner) {
    return NextResponse.json(
      { error: "Недостатньо прав для перегляду сесій." },
      { status: 403 },
    );
  }

  const currentSession = await getAdminSession(request);
  const sessions = await prisma.adminSession.findMany({
    where: { expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      userId: true,
      expiresAt: true,
      createdAt: true,
      user: {
        select: { username: true, active: true },
      },
    },
  });

  return NextResponse.json({
    sessions: sessions.map((session) => ({
      id: session.id,
      userId: session.userId,
      username: session.user.username,
      active: session.user.active,
      expiresAt: session.expiresAt,
      createdAt: session.createdAt,
      current: session.id === currentSession?.id,
    })),
  });
}
