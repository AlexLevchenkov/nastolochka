import { NextResponse } from "next/server";

import { storeRepository } from "@database/store-repository";
import { requireAdmin } from "@lib/auth/admin-auth";

export async function GET(request: Request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json(
      { error: "Потрібна автентифікація." },
      { status: 401 },
    );
  }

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
}
