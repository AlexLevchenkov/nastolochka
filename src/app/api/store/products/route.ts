import { NextResponse } from "next/server";

import {
  isSaveProductRequest,
  isSaveProductsRequest,
} from "@database/guards";
import { StoreInvalidInputError } from "@database/store-errors";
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
    if (!isSaveProductsRequest(payload)) {
      return NextResponse.json(
        { error: "Невірний формат списку товарів." },
        { status: 400 },
      );
    }

    const products = await storeRepository.saveProducts(payload.products);
    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не вдалося зберегти товари.",
      },
      { status: error instanceof StoreInvalidInputError ? 400 : 500 },
    );
  }
}

export async function POST(request: Request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json(
      { error: "Потрібна автентифікація." },
      { status: 401 },
    );
  }
  try {
    const payload: unknown = await request.json();
    if (!isSaveProductRequest(payload)) {
      return NextResponse.json(
        { error: "Невірний формат товару." },
        { status: 400 },
      );
    }

    const product = await storeRepository.saveProduct(payload.product);
    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не вдалося зберегти товар.",
      },
      { status: error instanceof StoreInvalidInputError ? 400 : 500 },
    );
  }
}
