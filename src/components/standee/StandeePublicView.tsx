"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  MapPin,
  Clock,
  ExternalLink,
  X,
  CheckCircle2,
  Copy,
  Check,
  QrCode,
  IndianRupee,
} from "lucide-react";
import { ShopBlock, ShopConfig } from "@/types/eaziqr";
import {
  BlockBrandIcon,
  ICON_OPTIONS,
  resolveDefaultIconKey,
} from "@/components/icons/BrandIcons";

interface StandeePublicViewProps {
  shop: ShopConfig;
  isOpen: boolean;
  isPreview?: boolean;
}

export function StandeePublicView({
  shop,
  isOpen,
  isPreview = false,
}: StandeePublicViewProps) {
  const [upiModalOpen, setUpiModalOpen] = useState(false);
  const [upiAmount, setUpiAmount] = useState("");
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string>("");
  const [copiedUpi, setCopiedUpi] = useState(false);

  const accent = shop.accentColor || "#1d4ed8";

  // Filter visible blocks; strictly enforce EaziPrints verification for print_upload
  const visibleBlocks = shop.blocks.filter((b) => {
    if (!b.enabled) return false;
    if (b.type === "print_upload" && !shop.eaziprintsVerified) return false;
    return true;
  });

  // Track scan once on mount (cookieless, batched on server)
  useEffect(() => {
    if (isPreview) return;
    const params = new URLSearchParams(window.location.search);
    const isNfc = params.get("src") === "nfc";
    const payload = JSON.stringify({
      slug: shop.slug,
      type: "scan",
      isNfc,
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/analytics/track",
        new Blob([payload], { type: "application/json" })
      );
    } else {
      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  }, [shop.slug, isPreview]);

  // Generate UPI QR whenever modal opens or amount changes
  const upiId =
    shop.upiId ||
    visibleBlocks.find((b) => b.type === "upi")?.value ||
    "";
  const upiUri = upiId
    ? `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
        shop.upiPayeeName || shop.name
      )}&cu=INR${
        upiAmount && Number(upiAmount) > 0
          ? `&am=${encodeURIComponent(upiAmount)}`
          : ""
      }`
    : "";

  useEffect(() => {
    if (!upiModalOpen || !upiUri) return;
    QRCode.toDataURL(upiUri, {
      width: 240,
      margin: 2,
      color: { dark: "#0f172a", light: "#ffffff" },
    })
      .then(setUpiQrDataUrl)
      .catch(() => {});
  }, [upiModalOpen, upiUri]);

  const trackClick = (blockId: string) => {
    if (isPreview) return;
    const payload = JSON.stringify({
      slug: shop.slug,
      type: "click",
      blockId,
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/analytics/track",
        new Blob([payload], { type: "application/json" })
      );
    }
  };

  const handleBlockClick = (block: ShopBlock) => {
    trackClick(block.id);
    if (block.type === "upi") {
      setUpiModalOpen(true);
      return;
    }
    if (block.type === "vcard") {
      const a = document.createElement("a");
      a.href = `/api/shops/${shop.slug}/vcard`;
      a.download = `${shop.slug}.vcf`;
      a.click();
      return;
    }
    if (block.type === "call") {
      window.open(`tel:${block.value}`, "_self");
      return;
    }
    if (block.value) {
      window.open(block.value, "_blank", "noopener,noreferrer");
    }
  };

  const initials = shop.name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-full bg-[#f8f9fb] flex flex-col items-center px-4 py-6 sm:py-10">
      <div className="w-full max-w-md space-y-4">
        {/* Shop Identity Card */}
        <div className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] p-6 shadow-xs text-center relative overflow-hidden">
          <div
            className="absolute inset-x-0 top-0 h-1.5"
            style={{ backgroundColor: accent }}
          />
          <div className="flex flex-col items-center">
            {shop.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={shop.logoUrl}
                alt={shop.name}
                className="h-20 w-20 rounded-2xl object-cover border border-[#e2e8f0] shadow-xs mb-3"
              />
            ) : (
              <div
                className="h-20 w-20 rounded-2xl flex items-center justify-center text-white text-2xl font-bold font-heading shadow-xs mb-3"
                style={{ backgroundColor: accent }}
              >
                {initials || "EQ"}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2 mb-1">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  isOpen
                    ? "bg-[#dbeafe] text-[#1e40af]"
                    : "bg-[#fee2e2] text-[#dc2626]"
                }`}
              >
                <Clock className="h-3 w-3" />
                {isOpen ? "Open Now" : "Closed"}
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#f1f5f9] text-[#475569]">
                {shop.category}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-[#0f172a] font-heading mt-1">
              {shop.name}
            </h1>
            {shop.localName && (
              <p className="text-sm font-medium text-[#475569] mt-0.5 leading-relaxed">
                {shop.localName}
              </p>
            )}
            <p className="text-sm text-[#64748b] mt-2 leading-relaxed">
              {shop.tagline}
            </p>
            {shop.city && (
              <p className="text-xs text-[#64748b] mt-2 inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {shop.city}
              </p>
            )}
          </div>
        </div>

        {/* Action Cards: List or Bento Layout */}
        <div
          className={
            shop.layout === "bento"
              ? "grid grid-cols-2 gap-3"
              : "flex flex-col gap-3"
          }
        >
          {visibleBlocks.map((block) => {
            const iconKey = resolveDefaultIconKey(block.type, block.icon);
            const iconMeta = ICON_OPTIONS.find((o) => o.key === iconKey);
            const isHighlighted =
              block.highlighted || block.type === "google_review";
            const isPrintUpload = block.type === "print_upload";
            const spanFull =
              shop.layout === "bento" && (isHighlighted || isPrintUpload);
            const isMultiColorBrand = [
              "google_review",
              "whatsapp",
              "google_maps",
              "maps",
              "instagram",
              "facebook",
              "youtube",
            ].includes(iconKey);

            const customBg = block.iconColor
              ? block.iconColor
              : isHighlighted
              ? isMultiColorBrand
                ? "#ffffff"
                : "rgba(255,255,255,0.2)"
              : isPrintUpload
              ? "#c2410c"
              : iconMeta?.defaultBg || "#f1f5f9";

            return (
              <button
                key={block.id}
                type="button"
                onClick={() => handleBlockClick(block)}
                style={
                  isHighlighted
                    ? { backgroundColor: accent, borderColor: accent }
                    : undefined
                }
                className={`group w-full text-left rounded-2xl border transition-all active:scale-[0.99] cursor-pointer ${
                  spanFull ? "col-span-2" : ""
                } ${
                  isHighlighted
                    ? "text-white p-4 shadow-sm hover:opacity-95"
                    : isPrintUpload
                    ? "bg-[#fff7ed] border-[#c2410c]/30 text-[#0f172a] p-4 hover:border-[#c2410c]"
                    : "bg-[#ffffff] border-[#e2e8f0] text-[#0f172a] p-3.5 hover:border-[#cbd5e1] hover:bg-[#f8f9fb]"
                }`}
              >
                <div
                  className={`flex items-center gap-3.5 ${
                    shop.layout === "bento" && !spanFull
                      ? "flex-col items-start gap-2.5"
                      : ""
                  }`}
                >
                  <div
                    style={{ backgroundColor: customBg }}
                    className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs"
                  >
                    <BlockBrandIcon
                      iconKey={iconKey}
                      className="h-5 w-5"
                      onDark={isHighlighted && !isMultiColorBrand && !block.iconColor}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm sm:text-[15px] truncate">
                        {block.label}
                      </span>
                      {shop.layout === "list" && (
                        <ExternalLink
                          className={`h-4 w-4 shrink-0 opacity-60 group-hover:opacity-100 ${
                            isHighlighted ? "text-white" : "text-[#64748b]"
                          }`}
                        />
                      )}
                    </div>
                    {block.subtitle && (
                      <p
                        className={`text-xs mt-0.5 line-clamp-1 ${
                          isHighlighted ? "text-white/85" : "text-[#64748b]"
                        }`}
                      >
                        {block.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Subtle Footer Badge */}
        <div className="pt-4 pb-2 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ffffff] border border-[#e2e8f0] text-xs text-[#64748b] hover:text-[#1d4ed8] transition-colors"
          >
            <QrCode className="h-3.5 w-3.5 text-[#1d4ed8]" />
            <span className="font-semibold text-[#0f172a]">EaziQR</span>
            <span>• by EaziBusiness</span>
          </Link>
        </div>
      </div>

      {/* UPI Payment Modal */}
      {upiModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0f172a]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] w-full max-w-sm p-6 shadow-xl relative">
            <button
              type="button"
              onClick={() => setUpiModalOpen(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg text-[#64748b] hover:bg-[#f1f5f9]"
              aria-label="Close UPI modal"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#dbeafe] text-[#1e40af] text-xs font-semibold mb-2">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified UPI Merchant
              </div>
              <h2 className="text-lg font-bold text-[#0f172a] font-heading">
                Pay {shop.upiPayeeName || shop.name}
              </h2>
              <p className="text-xs font-mono-code text-[#475569] mt-1">
                {upiId || "UPI ID not configured"}
              </p>
            </div>

            {upiQrDataUrl && (
              <div className="my-4 flex justify-center">
                <div className="p-3 bg-[#ffffff] border border-[#e2e8f0] rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={upiQrDataUrl}
                    alt="UPI Payment QR"
                    className="h-48 w-48"
                  />
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[#475569] mb-1">
                  Enter Amount (Optional, ₹)
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="e.g. 250"
                  value={upiAmount}
                  onChange={(e) => setUpiAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-sm font-mono-code focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
                />
              </div>

              {upiUri && (
                <a
                  href={upiUri}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-sm font-semibold transition-colors"
                >
                  <IndianRupee className="h-4 w-4" />
                  Open GPay / PhonePe / Paytm
                </a>
              )}

              {upiId && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(upiId);
                    setCopiedUpi(true);
                    setTimeout(() => setCopiedUpi(false), 2000);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl bg-[#f1f5f9] hover:bg-[#e2e8f0] text-[#0f172a] text-xs font-semibold transition-colors"
                >
                  {copiedUpi ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#1d4ed8]" />
                      Copied UPI ID
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy UPI ID
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
