import { NextResponse } from "next/server";

import {
  isSaveProductRequest,
  isSaveProductsRequest,
} from "@/lib/database/guards";
import { storeRepository } from "@/lib/database/store-repository";

export async function PUT(request: Request) {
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
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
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
      { status: 500 },
    );
  }
}
