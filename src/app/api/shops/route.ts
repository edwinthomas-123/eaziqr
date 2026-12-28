import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  listAllShops,
  listShopsByOwner,
  saveShop,
} from "@/lib/storage/repository";
import { ShopConfig } from "@/types/eaziqr";

export async function GET(req: NextRequest) {
  const ownerUid = req.nextUrl.searchParams.get("ownerUid");
  const shops = ownerUid
    ? await listShopsByOwner(ownerUid)
    : await listAllShops();
  return NextResponse.json({ shops });
}

export async function POST(req: NextRequest) {
  try {
    const shop = (await req.json()) as ShopConfig;
    if (!shop.slug || !shop.name) {
      return NextResponse.json(
        { error: "Shop slug and name are required" },
        { status: 400 }
      );
    }
    const saved = await saveShop(shop);
    revalidatePath(`/${saved.slug}`);
    return NextResponse.json({ shop: saved });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save shop";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
