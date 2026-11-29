import { NextResponse } from "next/server";

import { isSaveSettingsRequest } from "@/lib/database/guards";
import { storeRepository } from "@/lib/database/store-repository";

export async function PUT(request: Request) {
  try {
    const payload: unknown = await request.json();
    if (!isSaveSettingsRequest(payload)) {
      return NextResponse.json(
        { error: "Невірний формат налаштувань." },
        { status: 400 },
      );
    }

    const settings = await storeRepository.saveSettings(payload.settings);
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
