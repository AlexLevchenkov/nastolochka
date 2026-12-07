import { NextResponse } from "next/server";

import { storeRepository } from "@database/store-repository";
import { withAdmin } from "@lib/auth/admin-route-guards";

export const GET = withAdmin(async () => {
  try {
    return NextResponse.json(await storeRepository.getCheckoutConfiguration());
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не вдалося завантажити налаштування оформлення.",
      },
      { status: 500 },
    );
  }
});
