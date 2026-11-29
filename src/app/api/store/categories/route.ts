import { NextResponse } from "next/server";

import { storeRepository } from "@/lib/database/store-repository";

export async function PUT(request: Request) {
  try {
    const payload: unknown = await request.json();
    if (
      typeof payload !== "object" ||
      payload === null ||
      typeof Reflect.get(payload, "category") !== "object"
    ) {
      return NextResponse.json(
        { error: "Невірний формат категорії." },
        { status: 400 },
      );
    }

    const originalName = Reflect.get(payload, "originalName");
    const category = await storeRepository.saveCategory(
      Reflect.get(payload, "category"),
      typeof originalName === "string" ? originalName : undefined,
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
