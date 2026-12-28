import Link from "next/link";
import { QrCode } from "lucide-react";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md";
  subtleTag?: boolean;
}

export function BrandLogo({
  href = "/",
  size = "md",
  subtleTag = true,
}: BrandLogoProps) {
  const iconBox = size === "sm" ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-xl";
  const iconSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const titleSize = size === "sm" ? "text-base" : "text-lg";

  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group">
      <div
        className={`${iconBox} bg-[#1d4ed8] group-hover:bg-[#2563eb] transition-colors flex items-center justify-center shadow-sm`}
      >
        <QrCode className={`${iconSize} text-white`} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`${titleSize} font-bold tracking-tight text-[#0f172a] font-heading`}
        >
          EaziQR
        </span>
        {subtleTag && (
          <span className="text-[11px] font-medium text-[#64748b] mt-0.5">
            by EaziBusiness
          </span>
        )}
      </div>
    </Link>
  );
}
