import { NextResponse } from "next/server";

import { isSaveDeliveryOptionRequest } from "@database/guards";
import { storeRepository } from "@database/store-repository";
import { requireAdmin } from "@lib/auth/admin-auth";

export async function PUT(request: Request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json(
      { error: "Потрібна автентифікація." },
      { status: 401 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Невірний формат запиту." }, { status: 400 });
  }
  if (!isSaveDeliveryOptionRequest(payload)) {
    return NextResponse.json(
      { error: "Перевірте дані способу доставки." },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(
      await storeRepository.saveDeliveryOption(payload.deliveryOption),
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не вдалося зберегти спосіб доставки.",
      },
      { status: 500 },
    );
  }
}
