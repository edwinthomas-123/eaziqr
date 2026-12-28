"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { jsPDF } from "jspdf";
import {
  Download,
  FileText,
  Copy,
  Check,
  SmartphoneNfc,
  Printer,
} from "lucide-react";
import { ShopConfig } from "@/types/eaziqr";

interface StandeePrintGeneratorProps {
  shop: ShopConfig;
}

type PaperSize = "A5" | "A6";

export function StandeePrintGenerator({ shop }: StandeePrintGeneratorProps) {
  const [size, setSize] = useState<PaperSize>("A5");
  const [includeNfcBadge, setIncludeNfcBadge] = useState(true);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedNfc, setCopiedNfc] = useState(false);

  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://qr.eaziprints.com";
  const qrUrl = `${baseUrl}/${shop.slug}`;
  const nfcUrl = `${baseUrl}/${shop.slug}?src=nfc`;

  useEffect(() => {
    QRCode.toDataURL(qrUrl, {
      width: 600,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: "#0f172a",
        light: "#ffffff",
      },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [qrUrl]);

  const buildStandeeCanvas = async (): Promise<HTMLCanvasElement> => {
    const scale = 2; // Crisp print output
    const width = (size === "A5" ? 874 : 620) * scale;
    const height = (size === "A5" ? 1240 : 874) * scale;

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d")!;

    const accent = shop.accentColor || "#1d4ed8";

    // Background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // Top accent banner
    const bannerH = height * 0.22;
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, width, bannerH);

    // Shop Name
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = `bold ${Math.round(width * 0.055)}px sans-serif`;
    ctx.fillText(shop.name, width / 2, bannerH * 0.48, width * 0.86);

    if (shop.city) {
      ctx.fillStyle = "#dbeafe";
      ctx.font = `500 ${Math.round(width * 0.028)}px sans-serif`;
      ctx.fillText(shop.city, width / 2, bannerH * 0.72, width * 0.8);
    }

    // Callout pill
    const pillY = bannerH + height * 0.055;
    ctx.fillStyle = "#f1f5f9";
    const pillW = width * 0.72;
    const pillH = height * 0.052;
    ctx.beginPath();
    ctx.roundRect((width - pillW) / 2, pillY, pillW, pillH, 999);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.font = `bold ${Math.round(width * 0.027)}px sans-serif`;
    ctx.fillText(
      includeNfcBadge ? "SCAN QR OR TAP NFC" : "SCAN QR TO CONNECT",
      width / 2,
      pillY + pillH * 0.64
    );

    // QR Code box
    if (qrDataUrl) {
      const img = new Image();
      img.src = qrDataUrl;
      await new Promise<void>((res) => {
        img.onload = () => res();
        img.onerror = () => res();
      });
      const qrSize = width * 0.56;
      const qrX = (width - qrSize) / 2;
      const qrY = pillY + pillH + height * 0.04;

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 4 * scale;
      ctx.beginPath();
      ctx.roundRect(qrX - 24, qrY - 24, qrSize + 48, qrSize + 48, 28);
      ctx.stroke();

      ctx.drawImage(img, qrX, qrY, qrSize, qrSize);
    }

    // Action highlights
    const infoY = height * 0.83;
    ctx.fillStyle = "#475569";
    ctx.font = `600 ${Math.round(width * 0.026)}px sans-serif`;
    ctx.fillText(
      "Google Review  •  UPI Pay  •  WhatsApp  •  Menu",
      width / 2,
      infoY
    );

    // Slug URL
    ctx.fillStyle = accent;
    ctx.font = `600 ${Math.round(width * 0.024)}px monospace`;
    ctx.fillText(`qr.eaziprints.com/${shop.slug}`, width / 2, infoY + height * 0.045);

    // Footer branding
    ctx.fillStyle = "#64748b";
    ctx.font = `500 ${Math.round(width * 0.021)}px sans-serif`;
    ctx.fillText("Powered by EaziQR • by EaziBusiness", width / 2, height * 0.95);

    return canvas;
  };

  const downloadPng = async () => {
    const canvas = await buildStandeeCanvas();
    const link = document.createElement("a");
    link.download = `${shop.slug}-standee-${size}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const downloadPdf = async () => {
    const canvas = await buildStandeeCanvas();
    const format = size === "A5" ? "a5" : "a6";
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format,
    });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const imgData = canvas.toDataURL("image/png");
    pdf.addImage(imgData, "PNG", 0, 0, pageW, pageH);
    pdf.save(`${shop.slug}-standee-${size}.pdf`);
  };

  return (
    <div className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#0f172a] font-heading flex items-center gap-2">
            <Printer className="h-4 w-4 text-[#1d4ed8]" />
            Print-Ready Standee & NFC Export
          </h3>
          <p className="text-xs text-[#64748b] mt-0.5">
            Download high-DPI A5 or A6 artwork for acrylic or counter standees.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#f1f5f9] p-1 rounded-xl">
          {(["A5", "A6"] as PaperSize[]).map((paper) => (
            <button
              key={paper}
              type="button"
              onClick={() => setSize(paper)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                size === paper
                  ? "bg-[#ffffff] text-[#1d4ed8] shadow-xs"
                  : "text-[#475569] hover:text-[#0f172a]"
              }`}
            >
              {paper}
            </button>
          ))}
        </div>
      </div>

      {/* Standee Visual Preview */}
      <div className="flex flex-col sm:flex-row gap-5 items-center">
        <div className="w-56 shrink-0 bg-[#ffffff] rounded-2xl border border-[#cbd5e1] overflow-hidden shadow-sm text-center">
          <div
            className="px-3 py-4 text-white"
            style={{ backgroundColor: shop.accentColor || "#1d4ed8" }}
          >
            <div className="text-sm font-bold font-heading truncate">
              {shop.name}
            </div>
            {shop.city && (
              <div className="text-[10px] text-white/80 truncate">
                {shop.city}
              </div>
            )}
          </div>
          <div className="p-4 space-y-2.5">
            <div className="inline-block px-2.5 py-0.5 rounded-full bg-[#f1f5f9] text-[10px] font-bold text-[#0f172a]">
              {includeNfcBadge ? "SCAN QR OR TAP NFC" : "SCAN QR TO CONNECT"}
            </div>
            {qrDataUrl && (
              <div className="flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl}
                  alt="Standee QR"
                  className="h-32 w-32 border border-[#e2e8f0] rounded-xl p-1.5"
                />
              </div>
            )}
            <div className="text-[9px] font-medium text-[#475569]">
              Google Review • UPI • WhatsApp • Menu
            </div>
            <div className="text-[9px] font-mono-code text-[#1d4ed8] truncate">
              qr.eaziprints.com/{shop.slug}
            </div>
            <div className="text-[8px] text-[#64748b] pt-1 border-t border-[#f1f5f9]">
              EaziQR • by EaziBusiness
            </div>
          </div>
        </div>

        <div className="flex-1 w-full space-y-3">
          <label className="flex items-center gap-2 text-xs font-medium text-[#0f172a] cursor-pointer">
            <input
              type="checkbox"
              checked={includeNfcBadge}
              onChange={(e) => setIncludeNfcBadge(e.target.checked)}
              className="rounded border-[#cbd5e1] text-[#1d4ed8]"
            />
            Include &ldquo;TAP NFC&rdquo; callout on standee artwork
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={downloadPng}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Download {size} PNG
            </button>
            <button
              type="button"
              onClick={downloadPdf}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1e293b] hover:bg-[#0f172a] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <FileText className="h-4 w-4" />
              Download {size} PDF
            </button>
          </div>

          <div className="p-3 rounded-xl bg-[#f8f9fb] border border-[#e2e8f0] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0f172a] inline-flex items-center gap-1.5">
                <SmartphoneNfc className="h-3.5 w-3.5 text-[#1d4ed8]" />
                NFC Chip Tap URL
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(nfcUrl);
                  setCopiedNfc(true);
                  setTimeout(() => setCopiedNfc(false), 2000);
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d4ed8] hover:underline cursor-pointer"
              >
                {copiedNfc ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy URL
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] font-mono-code text-[#475569] break-all">
              {nfcUrl}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
