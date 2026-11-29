import { NextResponse } from "next/server";

import { storeRepository } from "@/lib/database/store-repository";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ name: string }> },
) {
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
