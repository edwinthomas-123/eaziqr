import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  getShopBySlug,
  listAllShops,
  listOrders,
  renameShopSlug,
  renewShopSubscription,
  saveShop,
  updateOrderStatus,
} from "@/lib/storage/repository";
import { OrderStatus, PlanId } from "@/types/eaziqr";

export async function GET() {
  const [shops, orders] = await Promise.all([listAllShops(), listOrders()]);
  return NextResponse.json({ shops, orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action:
        | "toggle_active"
        | "toggle_eaziprints"
        | "rename_slug"
        | "renew_shop"
        | "update_order_status";
      slug?: string;
      newSlug?: string;
      years?: number;
      plan?: PlanId;
      orderId?: string;
      status?: OrderStatus;
    };

    if (body.action === "toggle_active" && body.slug) {
      const shop = await getShopBySlug(body.slug);
      if (!shop) return NextResponse.json({ error: "Not found" }, { status: 404 });
      const saved = await saveShop({ ...shop, active: !shop.active });
      revalidatePath(`/${saved.slug}`);
      return NextResponse.json({ shop: saved });
    }

    if (body.action === "toggle_eaziprints" && body.slug) {
      const shop = await getShopBySlug(body.slug);
      if (!shop) return NextResponse.json({ error: "Not found" }, { status: 404 });
      const nextVerified = !shop.eaziprintsVerified;
      const saved = await saveShop({ ...shop, eaziprintsVerified: nextVerified });
      revalidatePath(`/${saved.slug}`);
      return NextResponse.json({ shop: saved });
    }

    if (body.action === "rename_slug" && body.slug && body.newSlug) {
      const saved = await renameShopSlug(body.slug, body.newSlug);
      revalidatePath(`/${body.slug}`);
      revalidatePath(`/${saved.slug}`);
      return NextResponse.json({ shop: saved });
    }

    if (body.action === "renew_shop" && body.slug) {
      const saved = await renewShopSubscription(
        body.slug,
        body.years || 1,
        body.plan
      );
      if (!saved) return NextResponse.json({ error: "Not found" }, { status: 404 });
      revalidatePath(`/${saved.slug}`);
      return NextResponse.json({ shop: saved });
    }

    if (body.action === "update_order_status" && body.orderId && body.status) {
      const order = await updateOrderStatus(body.orderId, body.status);
      if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
      return NextResponse.json({ order });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Admin action failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
