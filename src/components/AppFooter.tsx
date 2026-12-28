import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

export function AppFooter() {
  return (
    <footer className="mt-auto border-t border-[#e2e8f0] bg-[#ffffff]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <BrandLogo size="sm" />
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748b]">
          <Link href="/malabar-bakes" className="hover:text-[#1d4ed8]">
            Demo Standee
          </Link>
          <Link href="/pricing" className="hover:text-[#1d4ed8]">
            Pricing (UPI)
          </Link>
          <Link href="/dashboard" className="hover:text-[#1d4ed8]">
            Merchant Dashboard
          </Link>
          <Link href="/admin" className="hover:text-[#1d4ed8]">
            Admin
          </Link>
          <span className="font-mono-code text-[#475569]">
            qr.eaziprints.com
          </span>
        </div>
      </div>
    </footer>
  );
}
