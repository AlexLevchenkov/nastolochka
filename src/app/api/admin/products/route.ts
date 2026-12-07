import { NextResponse } from "next/server";
import { withAdmin } from "@lib/auth/admin-route-guards";
import { storeRepository } from "@database/store-repository";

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
