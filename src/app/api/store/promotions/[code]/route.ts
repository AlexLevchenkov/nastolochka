import { NextResponse } from "next/server";

import { storeRepository } from "@database/store-repository";
import { StoreEntityNotFoundError } from "@database/store-errors";
import { requireAdmin } from "@lib/auth/admin-auth";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ code: string }> },
) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json(
      { error: "Потрібна автентифікація." },
      { status: 401 },
    );
  }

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
}
