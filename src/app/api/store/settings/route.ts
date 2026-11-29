import { NextResponse } from "next/server";

import { storeRepository } from "@/lib/database/store-repository";

export async function PUT(request: Request) {
  try {
    const payload: unknown = await request.json();
    if (
      typeof payload !== "object" ||
      payload === null ||
      typeof Reflect.get(payload, "settings") !== "object"
    ) {
      return NextResponse.json(
        { error: "Невірний формат налаштувань." },
        { status: 400 },
      );
    }

    const settings = await storeRepository.saveSettings(
      Reflect.get(payload, "settings"),
    );
    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не вдалося зберегти налаштування.",
      },
      { status: 500 },
    );
  }
}
