import { ShopConfig } from "@/types/eaziqr";

function escapeVCard(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

export function generateShopVCard(shop: ShopConfig, publicUrl: string): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${escapeVCard(shop.name)}`,
    `ORG:${escapeVCard(shop.name)}`,
    `TITLE:${escapeVCard(shop.category)}`,
    `TEL;TYPE=WORK,VOICE:${shop.phone}`,
  ];

  if (shop.whatsapp) {
    lines.push(`TEL;TYPE=CELL,WHATSAPP:${shop.whatsapp}`);
  }
  if (shop.address) {
    lines.push(`ADR;TYPE=WORK:;;${escapeVCard(shop.address)};${escapeVCard(shop.city)};;India`);
  }
  if (publicUrl) {
    lines.push(`URL:${publicUrl}`);
  }
  if (shop.tagline) {
    lines.push(`NOTE:${escapeVCard(shop.tagline)} | Powered by EaziQR by EaziBusiness`);
  }

  lines.push("END:VCARD");
  return lines.join("\r\n");
}
