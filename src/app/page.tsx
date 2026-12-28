import { Suspense } from "react";
import Link from "next/link";
import { QrCode, ArrowRight, ShieldCheck } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { AppFooter } from "@/components/AppFooter";
import { listAllShops } from "@/lib/storage/repository";

async function DemoShopsGrid() {
  const shops = await listAllShops();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {shops.map((shop) => (
        <div
          key={shop.slug}
          className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] p-5 flex flex-col justify-between gap-4"
        >
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-mono-code text-[#1d4ed8] font-semibold">
                /{shop.slug}
              </span>
              {shop.eaziprintsVerified ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#fff7ed] text-[#c2410c] text-[10px] font-semibold">
                  <ShieldCheck className="h-3 w-3" />
                  Print-Shop
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-[#f1f5f9] text-[#475569] text-[10px] font-semibold uppercase">
                  {shop.layout}
                </span>
              )}
            </div>
            <h3 className="text-base font-bold text-[#0f172a] font-heading">
              {shop.name}
            </h3>
            {shop.localName && (
              <p className="text-xs text-[#475569]">{shop.localName}</p>
            )}
          </div>

          <div className="flex items-center gap-2 pt-3 border-t border-[#f1f5f9]">
            <Link
              href={`/${shop.slug}`}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-semibold transition-colors"
            >
              <QrCode className="h-3.5 w-3.5" />
              Open Standee
            </Link>
            <Link
              href={`/dashboard?slug=${shop.slug}`}
              className="px-3.5 py-2 rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#0f172a] text-xs font-semibold transition-colors"
            >
              Edit
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-full flex flex-col bg-[#f8f9fb]">
      <AppHeader active="home" />

      <main className="flex-1">
        {/* Minimal Hero */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-14 pb-12 text-center space-y-5">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-[#dbeafe] text-[#1e40af] text-xs font-semibold">
            qr.eaziprints.com • Smart QR Standee & Digital Card
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0f172a] font-heading tracking-tight leading-tight max-w-3xl mx-auto">
            One QR Standee for{" "}
            <span className="text-[#1d4ed8]">Reviews, UPI & WhatsApp</span>
          </h1>
          <p className="text-sm sm:text-base text-[#475569] max-w-xl mx-auto leading-relaxed">
            Built for local shops in India. Fast, mobile-first, and cached at
            the edge so thousands of scans cost near ₹0.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-sm font-semibold transition-colors"
            >
              Open Merchant Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/malabar-bakes"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ffffff] hover:bg-[#f1f5f9] border border-[#cbd5e1] text-[#0f172a] text-sm font-semibold transition-colors"
            >
              View Live Demo
            </Link>
          </div>
        </section>

        {/* Live Demos */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-16 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#64748b]">
              Live Demo Standees
            </h2>
            <Link
              href="/pricing"
              className="text-xs font-semibold text-[#1d4ed8] hover:underline"
            >
              Plans from ₹199/yr →
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="text-xs text-[#64748b]">Loading demos...</div>
            }
          >
            <DemoShopsGrid />
          </Suspense>
        </section>
      </main>

      <AppFooter />
    </div>
  );
}
