import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

interface AppHeaderProps {
  active?: "home" | "pricing" | "dashboard" | "admin";
}

export function AppHeader({ active }: AppHeaderProps) {
  const navItem = (
    href: string,
    label: string,
    key: AppHeaderProps["active"]
  ) => {
    const isActive = active === key;
    return (
      <Link
        href={href}
        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
          isActive
            ? "bg-[#dbeafe] text-[#1e40af]"
            : "text-[#475569] hover:text-[#0f172a] hover:bg-[#f1f5f9]"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-30 bg-[#ffffff]/95 backdrop-blur border-b border-[#e2e8f0]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <BrandLogo />
        <nav className="flex items-center gap-1 sm:gap-2">
          {navItem("/pricing", "Plans", "pricing")}
          {navItem("/dashboard", "Merchant Studio", "dashboard")}
          {navItem("/admin", "Super Admin", "admin")}
          <Link
            href="/malabar-bakes"
            className="hidden sm:inline-flex ml-2 px-3.5 py-1.5 rounded-lg text-sm font-semibold bg-[#1d4ed8] hover:bg-[#2563eb] text-white transition-colors"
          >
            Live Demo
          </Link>
        </nav>
      </div>
    </header>
  );
}
