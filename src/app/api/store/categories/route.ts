import { NextResponse } from "next/server";

import { isSaveCategoryRequest } from "@database/guards";
import { storeRepository } from "@database/store-repository";

export async function PUT(request: Request) {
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
}
