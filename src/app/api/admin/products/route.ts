import { NextResponse } from "next/server";
import { requireAdmin } from "@lib/auth/admin-auth";
import { storeRepository } from "@database/store-repository";

export async function GET(request: Request) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json(
      { error: "Потрібна автентифікація." },
      { status: 401 },
    );
  }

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
}
