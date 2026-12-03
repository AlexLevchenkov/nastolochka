import { NextResponse } from "next/server";

import { storeRepository } from "@database/store-repository";
import { requireAdmin } from "@lib/auth/admin-auth";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json(
      { error: "Потрібна автентифікація." },
      { status: 401 },
    );
  }
  try {
    const { id } = await context.params;
    const parsedId = Number(id);
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      return NextResponse.json(
        { error: "Невірний ідентифікатор товару." },
        { status: 400 },
      );
    }

    await storeRepository.deleteProduct(parsedId);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не вдалося видалити товар.",
      },
      { status: 500 },
    );
  }
}
