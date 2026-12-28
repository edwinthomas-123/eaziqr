import { Suspense } from "react";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { SuperAdminConsole } from "@/components/admin/SuperAdminConsole";
import { listAllShops, listOrders } from "@/lib/storage/repository";

async function AdminContent() {
  const [shops, orders] = await Promise.all([listAllShops(), listOrders()]);
  return <SuperAdminConsole initialShops={shops} initialOrders={orders} />;
}

export default function AdminPage() {
  return (
    <div className="min-h-full flex flex-col bg-[#f8f9fb]">
      <AppHeader active="admin" />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="max-w-6xl mx-auto px-4 py-10 text-sm text-[#64748b]">
              Loading Super Admin...
            </div>
          }
        >
          <AdminContent />
        </Suspense>
      </main>
      <AppFooter />
    </div>
  );
}
