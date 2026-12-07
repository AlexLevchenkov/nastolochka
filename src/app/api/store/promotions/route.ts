import { NextResponse } from "next/server";

import { isSavePromotionRequest } from "@database/guards";
import { storeRepository } from "@database/store-repository";
import { StoreEntityNotFoundError } from "@database/store-errors";
import { requireAdmin } from "@lib/auth/admin-auth";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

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
  if (!isSavePromotionRequest(payload)) {
    return NextResponse.json(
      { error: "Перевірте дані промокоду." },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json(
      await storeRepository.savePromotion(
        payload.promotion,
        payload.originalCode,
      ),
    );
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { error: "Промокод із таким кодом уже існує." },
        { status: 400 },
      );
    }
    if (error instanceof StoreEntityNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не вдалося зберегти промокод.",
      },
      { status: 500 },
    );
  }
}
