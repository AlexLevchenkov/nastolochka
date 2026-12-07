import { NextResponse } from "next/server";
import { prisma } from "@prisma-lib/client";
import { withOwner } from "@lib/auth/admin-route-guards";

export const GET = withOwner(async (_request, { session: currentSession }) => {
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
      current: session.id === currentSession.id,
    })),
  });
}, "Недостатньо прав для перегляду сесій.");
