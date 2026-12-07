import { NextResponse } from "next/server";
import { withAdmin } from "@lib/auth/admin-route-guards";

export const GET = withAdmin(async (_request, { user }) => {
  return NextResponse.json({
    user: { id: user.id, username: user.username, role: user.role },
  });
});
