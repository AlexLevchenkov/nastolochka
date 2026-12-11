import { NextResponse } from "next/server";
import {
  isUpdateProductPublicationRequest,
} from "@database/guards";
import { StoreEntityNotFoundError } from "@database/store-errors";
import { storeRepository } from "@database/store-repository";
import { withAdmin } from "@lib/auth/admin-route-guards";

export const GET = withAdmin(async () => {
  try {
    const products = await storeRepository.getAdminProducts();
    return NextResponse.json({ products });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не вдалося завантажити товари.",
      },
      { status: 500 },
    );
  }
});

export const PATCH = withAdmin(async (request) => {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Невірний формат запиту." },
      { status: 400 },
    );
  }
  if (!isUpdateProductPublicationRequest(payload)) {
    return NextResponse.json(
      { error: "Перевірте список товарів і статус публікації." },
      { status: 400 },
    );
  }

  try {
    await storeRepository.updateProductPublication(
      payload.ids,
      payload.isPublished,
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof StoreEntityNotFoundError) {
      return NextResponse.json({ error: error.message }, { status: 404 });
    }
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не вдалося змінити статус товарів.",
      },
      { status: 500 },
    );
  }
});
