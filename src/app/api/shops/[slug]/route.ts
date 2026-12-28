import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  getShopAnalytics,
  getShopBySlug,
  saveShop,
} from "@/lib/storage/repository";
import { ShopConfig } from "@/types/eaziqr";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const shop = await getShopBySlug(slug);
  if (!shop) {
    return NextResponse.json({ error: "Shop not found" }, { status: 404 });
  }
  const analytics = await getShopAnalytics(slug);
  return NextResponse.json(
    { shop, analytics },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=3600",
      },
    }
  );
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const existing = await getShopBySlug(slug);
    if (!existing) {
      return NextResponse.json({ error: "Shop not found" }, { status: 404 });
    }
    const patch = (await req.json()) as Partial<ShopConfig>;
    const merged: ShopConfig = {
      ...existing,
      ...patch,
      slug: existing.slug,
      // Prevent client-side escalation of eaziprintsVerified unless already verified
      eaziprintsVerified: existing.eaziprintsVerified,
    };
    const saved = await saveShop(merged);
    revalidatePath(`/${saved.slug}`);
    return NextResponse.json({ shop: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
