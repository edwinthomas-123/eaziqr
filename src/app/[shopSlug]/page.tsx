import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getShopBySlug, isShopOpenNow } from "@/lib/storage/repository";
import { StandeePublicView } from "@/components/standee/StandeePublicView";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ shopSlug: string }>;
}): Promise<Metadata> {
  const { shopSlug } = await params;
  const shop = await getShopBySlug(shopSlug);
  if (!shop) {
    return { title: "Shop Not Found — EaziQR" };
  }
  return {
    title: `${shop.name} — EaziQR`,
    description: shop.tagline,
  };
}

async function StandeeContent({
  params,
}: {
  params: Promise<{ shopSlug: string }>;
}) {
  const { shopSlug } = await params;
  const shop = await getShopBySlug(shopSlug);

  if (!shop || !shop.active) {
    notFound();
  }

  const isOpen = isShopOpenNow(shop);
  return <StandeePublicView shop={shop} isOpen={isOpen} />;
}

export default function ShopStandeePage({
  params,
}: {
  params: Promise<{ shopSlug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f8f9fb] flex items-center justify-center text-sm text-[#64748b]">
          Loading standee...
        </div>
      }
    >
      <StandeeContent params={params} />
    </Suspense>
  );
}
