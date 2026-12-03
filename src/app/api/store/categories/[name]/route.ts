import { NextResponse } from "next/server";

import { storeRepository } from "@database/store-repository";
import { requireAdmin } from "@lib/auth/admin-auth";

export async function DELETE(
  request: Request,
  context: { params: Promise<{ name: string }> },
) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json(
      { error: "Потрібна автентифікація." },
      { status: 401 },
    );
  }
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
}
