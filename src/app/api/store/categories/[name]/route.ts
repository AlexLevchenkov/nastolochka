import { NextResponse } from "next/server";

import { storeRepository } from "@database/store-repository";
import { withAdmin } from "@lib/auth/admin-route-guards";

export const DELETE = withAdmin(
  async (
    _request,
    _auth,
    context: { params: Promise<{ name: string }> },
  ) => {
    try {
      const { name } = await context.params;
      await storeRepository.deleteCategory(decodeURIComponent(name));
      return NextResponse.json({ success: true });
    } catch (error) {
      return NextResponse.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Не вдалося видалити категорію.",
        },
        { status: 500 },
      );
    }
  },
);
