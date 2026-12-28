import { NextRequest, NextResponse } from "next/server";
import { getShopBySlug } from "@/lib/storage/repository";
import { generateShopVCard } from "@/lib/vcard";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const shop = await getShopBySlug(slug);
  if (!shop) {
    return NextResponse.json({ error: "Shop not found" }, { status: 404 });
  }

  const origin = req.nextUrl.origin;
  const vcf = generateShopVCard(shop, `${origin}/${shop.slug}`);

  return new NextResponse(vcf, {
    status: 200,
    headers: {
      "Content-Type": "text/vcard; charset=utf-8",
      "Content-Disposition": `attachment; filename="${shop.slug}.vcf"`,
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=86400",
    },
  });
}
