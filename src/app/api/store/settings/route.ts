import { NextResponse } from "next/server";

import { isSaveSettingsRequest } from "@database/guards";
import { storeRepository } from "@database/store-repository";
import { withAdmin } from "@lib/auth/admin-route-guards";

export const PUT = withAdmin(async (request) => {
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
});
