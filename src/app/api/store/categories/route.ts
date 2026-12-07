import { NextResponse } from "next/server";

import { isSaveCategoryRequest } from "@database/guards";
import { storeRepository } from "@database/store-repository";
import { withAdmin } from "@lib/auth/admin-route-guards";

export const PUT = withAdmin(async (request) => {
  try {
    const payload: unknown = await request.json();
    if (!isSaveCategoryRequest(payload)) {
      return NextResponse.json(
        { error: "Невірний формат категорії." },
        { status: 400 },
      );
    }

    const category = await storeRepository.saveCategory(
      payload.category,
      payload.originalName,
    );
    return NextResponse.json(category);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не вдалося зберегти категорію.",
      },
      { status: 500 },
    );
  }
});
