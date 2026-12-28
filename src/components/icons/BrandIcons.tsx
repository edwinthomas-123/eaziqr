"use client";

import {
  Phone,
  BookOpen,
  Globe,
  UserPlus,
  Printer,
  Store,
  Coffee,
  ShoppingBag,
  Sparkles,
  Heart,
  Gift,
  Calendar,
  Camera,
  IndianRupee,
} from "lucide-react";

export interface IconOption {
  key: string;
  label: string;
  defaultBg: string;
}

export const ICON_OPTIONS: IconOption[] = [
  { key: "google_review", label: "Google Review", defaultBg: "#ffffff" },
  { key: "whatsapp", label: "WhatsApp", defaultBg: "#dcfce7" },
  { key: "google_maps", label: "Google Maps", defaultBg: "#e0f2fe" },
  { key: "instagram", label: "Instagram", defaultBg: "#fce7f3" },
  { key: "facebook", label: "Facebook", defaultBg: "#dbeafe" },
  { key: "youtube", label: "YouTube", defaultBg: "#fee2e2" },
  { key: "call", label: "Call / Phone", defaultBg: "#dbeafe" },
  { key: "upi", label: "UPI Pay", defaultBg: "#eef2ff" },
  { key: "menu", label: "Menu", defaultBg: "#fff7ed" },
  { key: "website", label: "Website", defaultBg: "#f1f5f9" },
  { key: "vcard", label: "Save Contact", defaultBg: "#f1f5f9" },
  { key: "print_upload", label: "Print Upload", defaultBg: "#fff7ed" },
  { key: "store", label: "Shop", defaultBg: "#f1f5f9" },
  { key: "coffee", label: "Cafe", defaultBg: "#fef3c7" },
  { key: "shopping_bag", label: "Order", defaultBg: "#dbeafe" },
  { key: "sparkles", label: "Special", defaultBg: "#f3e8ff" },
  { key: "heart", label: "Favorite", defaultBg: "#ffe4e6" },
  { key: "gift", label: "Offers", defaultBg: "#fff7ed" },
  { key: "calendar", label: "Booking", defaultBg: "#dcfce7" },
  { key: "camera", label: "Gallery", defaultBg: "#f1f5f9" },
];

export function resolveDefaultIconKey(blockType: string, customIcon?: string): string {
  if (customIcon && customIcon.trim()) return customIcon.trim();
  if (blockType === "maps") return "google_maps";
  return blockType;
}

export function BlockBrandIcon({
  iconKey,
  className = "h-5 w-5",
  onDark = false,
}: {
  iconKey: string;
  className?: string;
  onDark?: boolean;
}) {
  // Support custom emoji (non-ASCII or short symbol)
  if (
    iconKey &&
    !/^[a-z0-9_]+$/.test(iconKey) &&
    !iconKey.startsWith("http")
  ) {
    return (
      <span className="text-lg leading-none select-none" aria-hidden="true">
        {iconKey}
      </span>
    );
  }

  switch (iconKey) {
    case "google_review":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
      );

    case "whatsapp":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            fill="#25D366"
            d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.78 1.21 5.46 0 9.91-4.45 9.91-9.91C21.94 6.45 17.5 2 12.04 2z"
          />
          <path
            fill="#ffffff"
            d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z"
          />
        </svg>
      );

    case "google_maps":
    case "maps":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            fill="#1A73E8"
            d="M12 2C8.13 2 5 5.13 5 9c0 1.74.5 3.37 1.41 4.84.95 1.54 2.2 2.86 3.16 4.4.47.75.81 1.45 1.17 2.26.26.55.47 1.5 1.26 1.5s1-.95 1.26-1.5c.36-.81.7-1.51 1.17-2.26.96-1.54 2.21-2.86 3.16-4.4C18.5 12.37 19 10.74 19 9c0-3.87-3.13-7-7-7z"
          />
          <path
            fill="#EA4335"
            d="M12 2C8.13 2 5 5.13 5 9c0 1.74.5 3.37 1.41 4.84L12 9V2z"
          />
          <path
            fill="#FBBC04"
            d="M6.41 13.84c.95 1.54 2.2 2.86 3.16 4.4L12 9l-5.59 4.84z"
          />
          <path
            fill="#34A853"
            d="M12 9l-2.43 9.24c.47.75.81 1.45 1.17 2.26.26.55.47 1.5 1.26 1.5s1-.95 1.26-1.5c.36-.81.7-1.51 1.17-2.26.96-1.54 2.21-2.86 3.16-4.4L12 9z"
          />
          <circle cx="12" cy="9" r="2.7" fill="#ffffff" />
        </svg>
      );

    case "instagram":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="igGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FD5949" />
              <stop offset="50%" stopColor="#D6249F" />
              <stop offset="100%" stopColor="#285AEB" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#igGrad)" />
          <circle
            cx="12"
            cy="12"
            r="4.2"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1.9"
          />
          <circle cx="17.3" cy="6.7" r="1.2" fill="#ffffff" />
        </svg>
      );

    case "facebook":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#1877F2" />
          <path
            fill="#ffffff"
            d="M13.5 12.8h2.1l.33-2.55H13.5V8.62c0-.74.2-1.24 1.26-1.24h1.35V5.1c-.23-.03-1.04-.1-1.97-.1-1.95 0-3.29 1.19-3.29 3.38v1.87H8.65v2.55h2.2v6.6h2.65v-6.6z"
          />
        </svg>
      );

    case "youtube":
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path
            fill="#FF0000"
            d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.94 2C5.12 20 12 20 12 20s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"
          />
          <polygon fill="#ffffff" points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" />
        </svg>
      );

    case "upi":
      return (
        <IndianRupee
          className={`${className} ${onDark ? "text-white" : "text-[#4f46e5]"}`}
        />
      );
    case "call":
      return (
        <Phone
          className={`${className} ${onDark ? "text-white" : "text-[#1d4ed8]"}`}
        />
      );
    case "menu":
      return (
        <BookOpen
          className={`${className} ${onDark ? "text-white" : "text-[#c2410c]"}`}
        />
      );
    case "vcard":
      return (
        <UserPlus
          className={`${className} ${onDark ? "text-white" : "text-[#0f172a]"}`}
        />
      );
    case "print_upload":
      return (
        <Printer
          className={`${className} ${onDark ? "text-white" : "text-[#ffffff]"}`}
        />
      );
    case "store":
      return <Store className={`${className} ${onDark ? "text-white" : "text-[#1d4ed8]"}`} />;
    case "coffee":
      return <Coffee className={`${className} ${onDark ? "text-white" : "text-[#b45309]"}`} />;
    case "shopping_bag":
      return <ShoppingBag className={`${className} ${onDark ? "text-white" : "text-[#1d4ed8]"}`} />;
    case "sparkles":
      return <Sparkles className={`${className} ${onDark ? "text-white" : "text-[#7c3aed]"}`} />;
    case "heart":
      return <Heart className={`${className} ${onDark ? "text-white" : "text-[#e11d48]"}`} />;
    case "gift":
      return <Gift className={`${className} ${onDark ? "text-white" : "text-[#c2410c]"}`} />;
    case "calendar":
      return <Calendar className={`${className} ${onDark ? "text-white" : "text-[#15803d]"}`} />;
    case "camera":
      return <Camera className={`${className} ${onDark ? "text-white" : "text-[#475569]"}`} />;
    case "website":
    default:
      return (
        <Globe
          className={`${className} ${onDark ? "text-white" : "text-[#1d4ed8]"}`}
        />
      );
  }
}
