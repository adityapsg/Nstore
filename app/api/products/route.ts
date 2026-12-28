
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawIds = searchParams.get("ids");

    if (!rawIds) {
      return NextResponse.json([]);
    }

    const ids = [...new Set(
      rawIds.split(",").map((id) => id.trim()).filter(Boolean)
    )];

    if (ids.length === 0) {
      return NextResponse.json([]);
    }

    if (ids.length > 50) {
      return NextResponse.json(
        { error: "Too many product IDs." },
        { status: 400 }
      );
    }

    const products = await db.product.findMany({
      where: {
        id: { in: ids },
      },
      orderBy: {
        sortOrder: "asc",
      },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error("Wishlist products API error:", error);

    return NextResponse.json(
      { error: "Unable to retrieve wishlist products." },
      { status: 500 }
    );
  }
}
