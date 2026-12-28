"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  GripVertical,
  Plus,
  Save,
  ExternalLink,
  BarChart3,
  Eye,
  EyeOff,
  Trash2,
  Sparkles,
  Printer,
  CheckCircle2,
  LayoutGrid,
  List,
  ShieldCheck,
} from "lucide-react";
import {
  BlockType,
  ShopAnalytics,
  ShopBlock,
  ShopConfig,
} from "@/types/eaziqr";
import { StandeePublicView } from "@/components/standee/StandeePublicView";
import { StandeePrintGenerator } from "./StandeePrintGenerator";
import {
  BlockBrandIcon,
  ICON_OPTIONS,
  resolveDefaultIconKey,
} from "@/components/icons/BrandIcons";

interface MerchantEditorProps {
  initialShops: ShopConfig[];
  initialSlug?: string;
  eaziprintsToken?: string;
}

const STANDARD_BLOCK_TEMPLATES: {
  type: BlockType;
  label: string;
  subtitle: string;
  placeholder: string;
}[] = [
  {
    type: "google_review",
    label: "Rate Us on Google",
    subtitle: "Leave us a 5-star review!",
    placeholder: "https://g.page/r/your-shop/review",
  },
  {
    type: "whatsapp",
    label: "Chat on WhatsApp",
    subtitle: "Quick orders & enquiries",
    placeholder: "https://wa.me/919847000000",
  },
  {
    type: "call",
    label: "Call Now",
    subtitle: "Speak to our counter",
    placeholder: "+919847000000",
  },
  {
    type: "upi",
    label: "Pay via UPI",
    subtitle: "GPay, PhonePe, Paytm",
    placeholder: "yourshop@okicici",
  },
  {
    type: "menu",
    label: "Menu / Catalog",
    subtitle: "View items & prices",
    placeholder: "https://yourshop.in/menu",
  },
  {
    type: "maps",
    label: "Google Maps Directions",
    subtitle: "Navigate to our store",
    placeholder: "https://maps.google.com/?q=...",
  },
  {
    type: "instagram",
    label: "Instagram",
    subtitle: "Follow our latest updates",
    placeholder: "https://instagram.com/yourshop",
  },
  {
    type: "facebook",
    label: "Facebook",
    subtitle: "Connect on Facebook",
    placeholder: "https://facebook.com/yourshop",
  },
  {
    type: "youtube",
    label: "YouTube",
    subtitle: "Watch our videos",
    placeholder: "https://youtube.com/@yourshop",
  },
  {
    type: "website",
    label: "Website",
    subtitle: "Visit our official site",
    placeholder: "https://yourshop.in",
  },
  {
    type: "vcard",
    label: "Save Contact",
    subtitle: "Save phone & address to phonebook",
    placeholder: "vcard",
  },
];

const PRINT_UPLOAD_TEMPLATE = {
  type: "print_upload" as BlockType,
  label: "Print Upload QR",
  subtitle: "Send PDF / Photo directly to our print counter",
  placeholder: "https://eaziprints.com/upload/your-counter",
};

function SortableBlockItem({
  block,
  clicks,
  onChange,
  onRemove,
}: {
  block: ShopBlock;
  clicks: number;
  onChange: (updated: ShopBlock) => void;
  onRemove: () => void;
}) {
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const activeIconKey = resolveDefaultIconKey(block.type, block.icon);
  const iconMeta = ICON_OPTIONS.find((o) => o.key === activeIconKey);
  const previewBg = block.iconColor || iconMeta?.defaultBg || "#f1f5f9";

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-2xl border p-3.5 transition-colors ${
        block.enabled
          ? "bg-[#ffffff] border-[#e2e8f0]"
          : "bg-[#f8f9fb] border-[#e2e8f0] opacity-70"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="mt-1.5 p-1 rounded-lg text-[#64748b] hover:bg-[#f1f5f9] cursor-grab active:cursor-grabbing"
          aria-label="Drag to reorder"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIconPickerOpen((v) => !v)}
                title="Customize icon"
                style={{ backgroundColor: previewBg }}
                className="h-7 w-7 rounded-lg border border-[#e2e8f0] flex items-center justify-center hover:ring-2 hover:ring-[#1d4ed8] transition-all cursor-pointer"
              >
                <BlockBrandIcon iconKey={activeIconKey} className="h-4 w-4" />
              </button>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#f1f5f9] text-[11px] font-mono-code font-semibold text-[#475569]">
                {block.type}
              </span>
              <button
                type="button"
                onClick={() => setIconPickerOpen((v) => !v)}
                className="text-[11px] font-semibold text-[#1d4ed8] hover:underline cursor-pointer"
              >
                {iconPickerOpen ? "Close Icon" : "Change Icon"}
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono-code text-[#64748b]">
                {clicks} clicks
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange({ ...block, highlighted: !block.highlighted })
                }
                title="Highlight CTA"
                className={`p-1 rounded-lg text-xs transition-colors cursor-pointer ${
                  block.highlighted
                    ? "bg-[#dbeafe] text-[#1d4ed8]"
                    : "text-[#64748b] hover:bg-[#f1f5f9]"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...block, enabled: !block.enabled })}
                title={block.enabled ? "Hide block" : "Show block"}
                className="p-1 rounded-lg text-[#64748b] hover:bg-[#f1f5f9] cursor-pointer"
              >
                {block.enabled ? (
                  <Eye className="h-3.5 w-3.5 text-[#1d4ed8]" />
                ) : (
                  <EyeOff className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={onRemove}
                title="Remove block"
                className="p-1 rounded-lg text-[#64748b] hover:text-[#dc2626] hover:bg-[#fee2e2] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {iconPickerOpen && (
            <div className="rounded-xl bg-[#f8f9fb] border border-[#e2e8f0] p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#475569]">
                  Pick a Brand / Shop Icon
                </span>
                <div className="flex items-center gap-2">
                  <label className="text-[11px] text-[#64748b]">
                    Icon Bg:
                  </label>
                  <input
                    type="color"
                    value={block.iconColor || "#f1f5f9"}
                    onChange={(e) =>
                      onChange({ ...block, iconColor: e.target.value })
                    }
                    className="h-6 w-8 rounded border border-[#cbd5e1] cursor-pointer"
                  />
                  {block.iconColor && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange({ ...block, iconColor: undefined })
                      }
                      className="text-[11px] text-[#64748b] hover:text-[#0f172a] cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                {ICON_OPTIONS.map((opt) => {
                  const selected = activeIconKey === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      title={opt.label}
                      onClick={() => onChange({ ...block, icon: opt.key })}
                      style={{ backgroundColor: opt.defaultBg }}
                      className={`h-8 w-full rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                        selected
                          ? "border-[#1d4ed8] ring-2 ring-[#1d4ed8]/30"
                          : "border-[#e2e8f0] hover:border-[#cbd5e1]"
                      }`}
                    >
                      <BlockBrandIcon iconKey={opt.key} className="h-4 w-4" />
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={block.icon || ""}
                  onChange={(e) =>
                    onChange({ ...block, icon: e.target.value || undefined })
                  }
                  placeholder="Or type any emoji (e.g. ☕ 🍕 ⭐)"
                  className="flex-1 px-2.5 py-1 rounded-lg border border-[#cbd5e1] bg-[#ffffff] text-xs text-[#0f172a]"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={block.label}
              onChange={(e) => onChange({ ...block, label: e.target.value })}
              placeholder="Button title"
              className="px-2.5 py-1.5 rounded-lg border border-[#cbd5e1] text-xs font-semibold text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
            />
            <input
              type="text"
              value={block.subtitle || ""}
              onChange={(e) => onChange({ ...block, subtitle: e.target.value })}
              placeholder="Subtitle (optional)"
              className="px-2.5 py-1.5 rounded-lg border border-[#cbd5e1] text-xs text-[#475569] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
            />
          </div>

          {block.type !== "vcard" && (
            <input
              type="text"
              value={block.value}
              onChange={(e) => onChange({ ...block, value: e.target.value })}
              placeholder="URL / Phone / UPI ID"
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#cbd5e1] text-xs font-mono-code text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
            />
          )}
        </div>
      </div>
    </div>
  );
}

export function MerchantEditor({
  initialShops,
  initialSlug,
  eaziprintsToken,
}: MerchantEditorProps) {
  const [shops, setShops] = useState<ShopConfig[]>(initialShops);
  const [activeSlug, setActiveSlug] = useState<string>(
    initialSlug && initialShops.some((s) => s.slug === initialSlug)
      ? initialSlug
      : initialShops[0]?.slug || ""
  );
  const [draft, setDraft] = useState<ShopConfig | null>(
    () =>
      initialShops.find((s) => s.slug === activeSlug) || initialShops[0] || null
  );
  const [analytics, setAnalytics] = useState<ShopAnalytics | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string>("");
  const [tokenStatus, setTokenStatus] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"blocks" | "profile" | "print">(
    "blocks"
  );

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleSelectShop = (slug: string) => {
    setActiveSlug(slug);
    const found = shops.find((s) => s.slug === slug);
    if (found) setDraft(found);
  };

  // Fetch analytics for active shop
  useEffect(() => {
    if (!activeSlug) return;
    fetch(`/api/shops/${activeSlug}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.analytics) setAnalytics(d.analytics);
      })
      .catch(() => {});
  }, [activeSlug]);

  // Verify signed EaziPrints token if arriving from EaziPrints dashboard
  useEffect(() => {
    if (!eaziprintsToken) return;
    fetch(`/api/eaziprints/verify?token=${encodeURIComponent(eaziprintsToken)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.verified && data.slug) {
          setTokenStatus(
            `Verified EaziPrints Print-Shop (${data.slug}). Print Upload QR unlocked.`
          );
          setShops((prev) =>
            prev.map((s) =>
              s.slug === data.slug ? { ...s, eaziprintsVerified: true } : s
            )
          );
          setActiveSlug(data.slug);
          setDraft((prev) =>
            prev && prev.slug === data.slug
              ? { ...prev, eaziprintsVerified: true }
              : prev
          );
        } else {
          setTokenStatus("EaziPrints token invalid or expired.");
        }
      })
      .catch(() => {});
  }, [eaziprintsToken]);

  if (!draft) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center text-sm text-[#64748b]">
        No shops found.
      </div>
    );
  }

  const availableTemplates = draft.eaziprintsVerified
    ? [PRINT_UPLOAD_TEMPLATE, ...STANDARD_BLOCK_TEMPLATES]
    : STANDARD_BLOCK_TEMPLATES;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = draft.blocks.findIndex((b) => b.id === active.id);
    const newIndex = draft.blocks.findIndex((b) => b.id === over.id);
    setDraft({
      ...draft,
      blocks: arrayMove(draft.blocks, oldIndex, newIndex),
    });
  };

  const addBlock = (tpl: (typeof availableTemplates)[number]) => {
    const uid = crypto.randomUUID().slice(0, 8);
    const newBlock: ShopBlock = {
      id: `blk-${tpl.type}-${uid}`,
      type: tpl.type,
      label: tpl.label,
      subtitle: tpl.subtitle,
      value: tpl.placeholder,
      enabled: true,
    };
    setDraft({ ...draft, blocks: [...draft.blocks, newBlock] });
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMsg("");
    try {
      const res = await fetch(`/api/shops/${draft.slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setShops((prev) =>
        prev.map((s) => (s.slug === data.shop.slug ? data.shop : s))
      );
      setDraft(data.shop);
      setSaveMsg("Saved & published to edge cache!");
      setTimeout(() => setSaveMsg(""), 3000);
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : "Error saving");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Toolbar */}
      <div className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
              Active Shop
            </label>
            <select
              value={activeSlug}
              onChange={(e) => handleSelectShop(e.target.value)}
              className="mt-0.5 px-3 py-1.5 rounded-xl border border-[#cbd5e1] bg-[#f8f9fb] text-sm font-semibold text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]"
            >
              {shops.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name} (/{s.slug})
                </option>
              ))}
            </select>
          </div>

          {draft.eaziprintsVerified && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fff7ed] border border-[#c2410c]/30 text-[#c2410c] text-xs font-semibold">
              <ShieldCheck className="h-3.5 w-3.5" />
              EaziPrints Print-Shop Verified
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {saveMsg && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d4ed8]">
              <CheckCircle2 className="h-4 w-4" />
              {saveMsg}
            </span>
          )}
          <Link
            href={`/${draft.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#cbd5e1] bg-[#ffffff] hover:bg-[#f1f5f9] text-xs font-semibold text-[#0f172a] transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Public Page
          </Link>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save & Publish"}
          </button>
        </div>
      </div>

      {tokenStatus && (
        <div className="rounded-xl bg-[#dbeafe] border border-[#1d4ed8]/20 px-4 py-2.5 text-xs font-semibold text-[#1e40af]">
          {tokenStatus}
        </div>
      )}

      {/* Analytics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] p-4">
          <div className="text-xs text-[#64748b] flex items-center gap-1.5">
            <BarChart3 className="h-3.5 w-3.5 text-[#1d4ed8]" />
            Total QR Scans
          </div>
          <div className="text-2xl font-bold font-mono-code text-[#0f172a] mt-1">
            {analytics?.totalScans ?? 0}
          </div>
        </div>
        <div className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] p-4">
          <div className="text-xs text-[#64748b]">NFC Taps</div>
          <div className="text-2xl font-bold font-mono-code text-[#1d4ed8] mt-1">
            {analytics?.nfcScans ?? 0}
          </div>
        </div>
        <div className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] p-4">
          <div className="text-xs text-[#64748b]">Active Plan</div>
          <div className="text-sm font-bold text-[#0f172a] mt-2 uppercase font-mono-code">
            {draft.plan.replace(/_/g, " ")}
          </div>
        </div>
        <div className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] p-4">
          <div className="text-xs text-[#64748b]">Valid Until</div>
          <div className="text-sm font-bold font-mono-code text-[#0f172a] mt-2">
            {new Date(draft.expiresAt).toLocaleDateString("en-IN")}
          </div>
        </div>
      </div>

      {/* Main Split: Editor (Left) + Live Mobile Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          {/* Sub-tabs */}
          <div className="flex items-center gap-1.5 bg-[#f1f5f9] p-1 rounded-xl w-fit">
            {[
              { id: "blocks", label: "Cards & Drag-Drop" },
              { id: "profile", label: "Shop Profile & Theme" },
              { id: "print", label: "A5/A6 Standee & NFC" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as typeof activeTab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === t.id
                    ? "bg-[#ffffff] text-[#1d4ed8] shadow-xs"
                    : "text-[#475569] hover:text-[#0f172a]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === "blocks" && (
            <div className="space-y-4">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={draft.blocks.map((b) => b.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2.5">
                    {draft.blocks.map((block) => (
                      <SortableBlockItem
                        key={block.id}
                        block={block}
                        clicks={analytics?.blockClicks[block.id] ?? 0}
                        onChange={(updated) =>
                          setDraft({
                            ...draft,
                            blocks: draft.blocks.map((b) =>
                              b.id === block.id ? updated : b
                            ),
                          })
                        }
                        onRemove={() =>
                          setDraft({
                            ...draft,
                            blocks: draft.blocks.filter(
                              (b) => b.id !== block.id
                            ),
                          })
                        }
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>

              {/* Add Block Picker */}
              <div className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] p-4">
                <div className="text-xs font-bold text-[#0f172a] mb-2.5 flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-[#1d4ed8]" />
                  Add Action Card
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableTemplates.map((tpl) => (
                    <button
                      key={tpl.type}
                      type="button"
                      onClick={() => addBlock(tpl)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                        tpl.type === "print_upload"
                          ? "bg-[#fff7ed] border-[#c2410c]/40 text-[#c2410c] hover:bg-[#ffedd5]"
                          : "bg-[#f8f9fb] border-[#e2e8f0] text-[#0f172a] hover:border-[#1d4ed8] hover:text-[#1d4ed8]"
                      }`}
                    >
                      {tpl.type === "print_upload" && (
                        <Printer className="h-3.5 w-3.5" />
                      )}
                      + {tpl.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Shop Name (English)
                  </label>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) =>
                      setDraft({ ...draft, name: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Local / Malayalam Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={draft.localName || ""}
                    onChange={(e) =>
                      setDraft({ ...draft, localName: e.target.value })
                    }
                    placeholder="ഉദാ: മലബാർ ബേക്സ്"
                    className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  value={draft.tagline}
                  onChange={(e) =>
                    setDraft({ ...draft, tagline: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={draft.category}
                    onChange={(e) =>
                      setDraft({ ...draft, category: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={draft.city}
                    onChange={(e) =>
                      setDraft({ ...draft, city: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    UPI ID
                  </label>
                  <input
                    type="text"
                    value={draft.upiId || ""}
                    onChange={(e) =>
                      setDraft({ ...draft, upiId: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-sm font-mono-code"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#f1f5f9]">
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Open / Closed Status
                  </label>
                  <select
                    value={draft.hours.mode}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hours: {
                          ...draft.hours,
                          mode: e.target.value as ShopConfig["hours"]["mode"],
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-sm"
                  >
                    <option value="auto">Auto (IST Hours)</option>
                    <option value="force_open">Force Open</option>
                    <option value="force_closed">Force Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Card Layout
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, layout: "list" })}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                        draft.layout === "list"
                          ? "bg-[#dbeafe] border-[#1d4ed8] text-[#1e40af]"
                          : "border-[#cbd5e1] text-[#475569]"
                      }`}
                    >
                      <List className="h-3.5 w-3.5" />
                      List
                    </button>
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, layout: "bento" })}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                        draft.layout === "bento"
                          ? "bg-[#dbeafe] border-[#1d4ed8] text-[#1e40af]"
                          : "border-[#cbd5e1] text-[#475569]"
                      }`}
                    >
                      <LayoutGrid className="h-3.5 w-3.5" />
                      Bento
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Shop Accent Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={draft.accentColor || "#1d4ed8"}
                      onChange={(e) =>
                        setDraft({ ...draft, accentColor: e.target.value })
                      }
                      className="h-9 w-12 rounded-lg border border-[#cbd5e1] cursor-pointer"
                    />
                    <span className="text-xs font-mono-code text-[#475569]">
                      {draft.accentColor || "#1d4ed8"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "print" && <StandeePrintGenerator shop={draft} />}
        </div>

        {/* Live Mobile Preview */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#64748b] mb-2">
            Live Mobile Standee Preview
          </div>
          <div className="w-full max-w-[380px] rounded-[2.25rem] border-[6px] border-[#1e293b] bg-[#f8f9fb] overflow-hidden shadow-xl max-h-[720px] overflow-y-auto">
            <StandeePublicView
              shop={draft}
              isOpen={draft.hours.mode !== "force_closed"}
              isPreview
            />
          </div>
        </div>
      </div>
    </div>
  );
}
