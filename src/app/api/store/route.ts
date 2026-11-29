import { NextResponse } from "next/server";

import { storeRepository } from "@/lib/database/store-repository";

export async function GET() {
  try {
    return NextResponse.json(await storeRepository.getSnapshot());
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не вдалося завантажити дані магазину.",
      },
      { status: 500 },
    );
  }
}
