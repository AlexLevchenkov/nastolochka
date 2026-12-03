import { NextResponse } from "next/server";

import { isSaveSettingsRequest } from "@database/guards";
import { storeRepository } from "@database/store-repository";
import { requireAdmin } from "@lib/auth/admin-auth";

export async function PUT(request: Request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json(
      { error: "Потрібна автентифікація." },
      { status: 401 },
    );
  }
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
