import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  signEaziPrintsToken,
  verifyEaziPrintsToken,
} from "@/lib/eaziprints/token";
import { getShopBySlug, saveShop } from "@/lib/storage/repository";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json({ verified: false, error: "Missing token" }, { status: 400 });
  }

  const payload = verifyEaziPrintsToken(token);
  if (!payload) {
    return NextResponse.json(
      { verified: false, error: "Invalid or expired EaziPrints token" },
      { status: 401 }
    );
  }

  const shop = await getShopBySlug(payload.slug);
  if (shop && !shop.eaziprintsVerified) {
    await saveShop({ ...shop, eaziprintsVerified: true });
    revalidatePath(`/${shop.slug}`);
  }

  return NextResponse.json({
    verified: true,
    slug: payload.slug,
    uid: payload.uid,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { slug?: string; uid?: string };
    if (!body.slug || !body.uid) {
      return NextResponse.json(
        { error: "slug and uid are required" },
        { status: 400 }
      );
    }
    const token = signEaziPrintsToken({
      slug: body.slug,
      uid: body.uid,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24, // 24h
    });
    return NextResponse.json({ token });
  } catch {
    return NextResponse.json({ error: "Failed to sign token" }, { status: 400 });
  }
}
