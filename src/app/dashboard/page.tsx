import { Suspense } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { MerchantEditor } from "@/components/dashboard/MerchantEditor";
import { listAllShops } from "@/lib/storage/repository";

async function DashboardContent({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; eaziprints_token?: string }>;
}) {
  const sp = await searchParams;
  const shops = await listAllShops();
  return (
    <MerchantEditor
      initialShops={shops}
      initialSlug={sp.slug}
      eaziprintsToken={sp.eaziprints_token}
    />
  );
}

export default function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string; eaziprints_token?: string }>;
}) {
  return (
    <div className="min-h-full flex flex-col bg-[#f8f9fb]">
      <AppHeader active="dashboard" />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 py-10 text-sm text-[#64748b]">
              Loading Merchant Studio...
            </div>
          }
        >
          <DashboardContent searchParams={searchParams} />
        </Suspense>
      </main>
      <AppFooter />
    </div>
  );
}
