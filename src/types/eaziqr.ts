export type BlockType =
  | "google_review"
  | "whatsapp"
  | "call"
  | "maps"
  | "instagram"
  | "facebook"
  | "youtube"
  | "website"
  | "upi"
  | "menu"
  | "vcard"
  | "print_upload";

export type LayoutMode = "list" | "bento";

export type PlanId =
  | "digital_only"
  | "acrylic_standee"
  | "nfc_qr_standee"
  | "renewal";

export type OrderStatus = "pending" | "printing" | "shipped" | "delivered";

export interface ShopBlock {
  id: string;
  type: BlockType;
  label: string;
  subtitle?: string;
  value: string; // URL, phone number, UPI ID, or upload endpoint
  enabled: boolean;
  highlighted?: boolean;
  icon?: string; // Custom icon key (e.g. "whatsapp", "google_maps", "instagram") or emoji
  iconColor?: string; // Optional custom hex color for icon container/tint
}

export interface BusinessHours {
  mode: "auto" | "force_open" | "force_closed";
  openTime: string; // "09:00"
  closeTime: string; // "21:30"
  closedDays?: number[]; // 0 = Sunday ... 6 = Saturday
}

/**
 * Ultra-low-cost single-document representation of a shop's entire standee.
 * Stored as 1 JSON blob / 1 Firestore document (`shops/{slug}`).
 */
export interface ShopConfig {
  slug: string;
  ownerUid: string;
  ownerEmail?: string;
  name: string;
  localName?: string; // e.g., Malayalam title
  tagline: string;
  category: string;
  city: string;
  logoUrl?: string;
  phone: string;
  whatsapp?: string;
  upiId?: string;
  upiPayeeName?: string;
  address?: string;
  hours: BusinessHours;
  layout: LayoutMode;
  accentColor?: string; // Optional per-shop accent override (defaults to #1d4ed8)
  eaziprintsVerified: boolean; // Only true for verified EaziPrints print shops
  plan: PlanId;
  active: boolean;
  expiresAt: string; // ISO date string
  updatedAt: string;
  blocks: ShopBlock[];
}

export interface ShopAnalytics {
  slug: string;
  totalScans: number;
  nfcScans: number;
  blockClicks: Record<string, number>;
  lastUpdatedAt: string;
}

export interface StandeeOrder {
  id: string;
  slug: string;
  shopName: string;
  ownerEmail: string;
  phone: string;
  plan: PlanId;
  amountInr: number;
  status: OrderStatus;
  paymentId: string;
  razorpayOrderId?: string;
  shippingAddress?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EaziQRStoreData {
  shops: Record<string, ShopConfig>;
  analytics: Record<string, ShopAnalytics>;
  orders: StandeeOrder[];
}

export interface PlanDefinition {
  id: PlanId;
  name: string;
  badge?: string;
  priceRange: string;
  amountInr: number;
  period: string;
  description: string;
  includesPhysical: boolean;
  features: string[];
}

export const PLANS: PlanDefinition[] = [
  {
    id: "digital_only",
    name: "Digital Only",
    priceRange: "₹199–₹299/yr",
    amountInr: 249,
    period: "per year",
    description: "Instant QR standee page + printable A5/A6 PDF & PNG.",
    includesPhysical: false,
    features: [
      "Custom qr.eaziprints.com/your-shop link",
      "Print-ready A5 & A6 PNG/PDF standee download",
      "Google Review, WhatsApp, UPI QR & vCard",
      "Scan & button click analytics",
    ],
  },
  {
    id: "acrylic_standee",
    name: "Acrylic Standee",
    badge: "Most Popular",
    priceRange: "₹599–₹799",
    amountInr: 699,
    period: "one-time + Year 1 included",
    description: "Premium laser-printed acrylic counter standee shipped to your shop.",
    includesPhysical: true,
    features: [
      "Heavy-duty 3mm crystal acrylic standee",
      "Custom shop logo & high-contrast QR",
      "Includes 1 full year of EaziQR Digital",
      "Free shipping across Kerala & India",
    ],
  },
  {
    id: "nfc_qr_standee",
    name: "NFC + QR Standee",
    badge: "Smart Tap",
    priceRange: "₹999–₹1,499",
    amountInr: 1199,
    period: "one-time + Year 1 included",
    description: "Tap-to-open NFC chip embedded inside an acrylic standee + QR fallback.",
    includesPhysical: true,
    features: [
      "Embedded NTAG215 NFC + crisp QR code",
      "Works on iPhone & Android without any app",
      "Dedicated NFC tap tracking (?src=nfc)",
      "Includes 1 full year of EaziQR Digital",
    ],
  },
  {
    id: "renewal",
    name: "Year 2+ Renewal",
    priceRange: "₹199–₹399/yr",
    amountInr: 249,
    period: "per year",
    description: "Keep your existing QR & NFC standee live with zero hardware changes.",
    includesPhysical: false,
    features: [
      "Extends validity by 12 months",
      "Zero downtime for printed QR & NFC tags",
      "Unlimited edits & analytics retention",
    ],
  },
];
