
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    // Verify ElevenLabs webhook secret
    const secret = request.headers.get("x-nstore-agent-secret");

    if (
      !process.env.NSTORE_ELEVENLABS_WEBHOOK_SECRET ||
      secret !== process.env.NSTORE_ELEVENLABS_WEBHOOK_SECRET
    ) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Read search query
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim();

    if (!query || query.length < 2 || query.length > 100) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a search term between 2 and 100 characters."
        },
        { status: 400 }
      );
    }

    // Search products
    const products = await prisma.product.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { category: { contains: query, mode: "insensitive" } },
          { kind: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
          { color: { contains: query, mode: "insensitive" } }
        ]
      },
      select: {
        id: true,
        name: true,
        category: true,
        kind: true,
        color: true,
        price: true,
        salePrice: true,
        rating: true,
        reviewCount: true,
        stock: true,
        description: true,
        features: true
      },
      orderBy: {
        sortOrder: "asc"
      },
      take: 10
    });

    const formattedProducts = products.map((product) => ({
      ...product,
      finalPrice: product.salePrice ?? product.price,
      available: product.stock > 0
    }));

    return NextResponse.json({
      success: true,
      count: formattedProducts.length,
      products: formattedProducts
    });

  } catch (error) {
    console.error("NStore product search error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to search products right now."
      },
      { status: 500 }
    );
  }
}
