import { NextResponse } from "next/server";
import { requireAdmin } from "@lib/auth/admin-auth";

export async function GET(request: Request) {
  const user = await requireAdmin(request);
  if (!user) {
    return NextResponse.json(
      { error: "Потрібна автентифікація." },
      { status: 401 },
    );
  }
  return NextResponse.json({
    user: { id: user.id, username: user.username, role: user.role },
  });
}
