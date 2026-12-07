import { NextResponse } from "next/server";

import { storeRepository } from "@database/store-repository";
import { StoreEntityNotFoundError } from "@database/store-errors";
import { withAdmin } from "@lib/auth/admin-route-guards";

export const DELETE = withAdmin(
  async (
    _request,
    _auth,
    context: { params: Promise<{ code: string }> },
  ) => {
    try {
      const { code } = await context.params;
      await storeRepository.deletePromotion(decodeURIComponent(code));
      return NextResponse.json({ success: true });
    } catch (error) {
      if (error instanceof StoreEntityNotFoundError) {
        return NextResponse.json({ error: error.message }, { status: 404 });
      }
      return NextResponse.json(
        {
          error:
            error instanceof Error
              ? error.message
              : "Не вдалося видалити промокод.",
        },
        { status: 500 },
      );
    }
  },
);
