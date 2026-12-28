"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Package,
  RefreshCw,
  Edit3,
  ExternalLink,
  KeyRound,
  Copy,
  Check,
} from "lucide-react";
import { OrderStatus, ShopConfig, StandeeOrder } from "@/types/eaziqr";

interface SuperAdminConsoleProps {
  initialShops: ShopConfig[];
  initialOrders: StandeeOrder[];
}

export function SuperAdminConsole({
  initialShops,
  initialOrders,
}: SuperAdminConsoleProps) {
  const [shops, setShops] = useState<ShopConfig[]>(initialShops);
  const [orders, setOrders] = useState<StandeeOrder[]>(initialOrders);
  const [tab, setTab] = useState<"shops" | "orders">("shops");
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [newSlugValue, setNewSlugValue] = useState("");
  const [handoffLink, setHandoffLink] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const runAdminAction = async (payload: Record<string, unknown>) => {
    setStatusMsg("");
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusMsg(data.error || "Action failed");
      return null;
    }
    return data;
  };

  const toggleActive = async (slug: string) => {
    const data = await runAdminAction({ action: "toggle_active", slug });
    if (data?.shop) {
      setShops((prev) =>
        prev.map((s) => (s.slug === slug ? data.shop : s))
      );
    }
  };

  const toggleEaziPrints = async (slug: string) => {
    const data = await runAdminAction({ action: "toggle_eaziprints", slug });
    if (data?.shop) {
      setShops((prev) =>
        prev.map((s) => (s.slug === slug ? data.shop : s))
      );
    }
  };

  const renewShop = async (slug: string) => {
    const data = await runAdminAction({
      action: "renew_shop",
      slug,
      years: 1,
    });
    if (data?.shop) {
      setShops((prev) =>
        prev.map((s) => (s.slug === slug ? data.shop : s))
      );
      setStatusMsg(`Extended /${slug} by +1 year.`);
    }
  };

  const handleRenameSlug = async (oldSlug: string) => {
    if (!newSlugValue.trim()) return;
    const data = await runAdminAction({
      action: "rename_slug",
      slug: oldSlug,
      newSlug: newSlugValue.trim(),
    });
    if (data?.shop) {
      setShops((prev) =>
        prev.map((s) => (s.slug === oldSlug ? data.shop : s))
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.slug === oldSlug ? { ...o, slug: data.shop.slug } : o
        )
      );
      setEditingSlug(null);
      setNewSlugValue("");
      setStatusMsg(`Renamed /${oldSlug} → /${data.shop.slug}`);
    }
  };

  const updateOrder = async (orderId: string, status: OrderStatus) => {
    const data = await runAdminAction({
      action: "update_order_status",
      orderId,
      status,
    });
    if (data?.order) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? data.order : o))
      );
    }
  };

  const generateEaziPrintsHandoff = async (shop: ShopConfig) => {
    const res = await fetch("/api/eaziprints/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: shop.slug, uid: shop.ownerUid }),
    });
    const data = await res.json();
    if (data.token) {
      const url = `${window.location.origin}/dashboard?slug=${shop.slug}&eaziprints_token=${data.token}`;
      setHandoffLink(url);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0f172a] font-heading">
            EaziQR Super Admin
          </h1>
          <p className="text-xs text-[#64748b] mt-0.5">
            Manage shops, custom slugs, EaziPrints verification, standee orders
            & renewals.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-[#f1f5f9] p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setTab("shops")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === "shops"
                ? "bg-[#ffffff] text-[#1d4ed8] shadow-xs"
                : "text-[#475569]"
            }`}
          >
            Shops ({shops.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("orders")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              tab === "orders"
                ? "bg-[#ffffff] text-[#1d4ed8] shadow-xs"
                : "text-[#475569]"
            }`}
          >
            Standee Orders ({orders.length})
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl bg-[#dbeafe] border border-[#1d4ed8]/20 px-4 py-2.5 text-xs font-semibold text-[#1e40af]">
          {statusMsg}
        </div>
      )}

      {handoffLink && (
        <div className="rounded-2xl bg-[#fff7ed] border border-[#c2410c]/30 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#c2410c] flex items-center gap-1.5">
              <KeyRound className="h-4 w-4" />
              Signed EaziPrints Print-Shop Handoff URL (24h valid)
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(handoffLink);
                setCopiedLink(true);
                setTimeout(() => setCopiedLink(false), 2000);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#c2410c] cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Link
                </>
              )}
            </button>
          </div>
          <p className="text-[11px] font-mono-code text-[#0f172a] break-all">
            {handoffLink}
          </p>
        </div>
      )}

      {tab === "shops" && (
        <div className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e2e8f0] bg-[#f8f9fb] text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                <th className="py-3 px-4">Shop & Slug</th>
                <th className="py-3 px-4">Plan & Expiry</th>
                <th className="py-3 px-4">EaziPrints</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0] text-xs">
              {shops.map((shop) => (
                <tr key={shop.slug} className="hover:bg-[#f8f9fb]">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-[#0f172a]">{shop.name}</div>
                    {editingSlug === shop.slug ? (
                      <div className="flex items-center gap-1.5 mt-1">
                        <input
                          value={newSlugValue}
                          onChange={(e) => setNewSlugValue(e.target.value)}
                          placeholder="new-custom-slug"
                          className="px-2 py-1 rounded-lg border border-[#cbd5e1] font-mono-code text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleRenameSlug(shop.slug)}
                          className="px-2 py-1 rounded-lg bg-[#1d4ed8] text-white font-semibold"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingSlug(null)}
                          className="px-2 py-1 rounded-lg bg-[#f1f5f9] text-[#475569]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono-code text-[#1d4ed8]">
                          /{shop.slug}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingSlug(shop.slug);
                            setNewSlugValue(shop.slug);
                          }}
                          title="Edit custom slug"
                          className="text-[#64748b] hover:text-[#0f172a] cursor-pointer"
                        >
                          <Edit3 className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="font-mono-code font-semibold text-[#0f172a] uppercase">
                      {shop.plan.replace(/_/g, " ")}
                    </div>
                    <div className="text-[11px] font-mono-code text-[#64748b]">
                      Exp: {new Date(shop.expiresAt).toLocaleDateString("en-IN")}
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => toggleEaziPrints(shop.slug)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                        shop.eaziprintsVerified
                          ? "bg-[#fff7ed] text-[#c2410c] border border-[#c2410c]/30"
                          : "bg-[#f1f5f9] text-[#64748b]"
                      }`}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      {shop.eaziprintsVerified ? "Print-Shop" : "Standard"}
                    </button>
                  </td>

                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => toggleActive(shop.slug)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                        shop.active
                          ? "bg-[#dbeafe] text-[#1e40af]"
                          : "bg-[#fee2e2] text-[#dc2626]"
                      }`}
                    >
                      {shop.active ? "Active" : "Suspended"}
                    </button>
                  </td>

                  <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => renewShop(shop.slug)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#f1f5f9] hover:bg-[#dbeafe] text-[#0f172a] hover:text-[#1e40af] font-semibold cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" />
                      +1 Yr
                    </button>
                    <button
                      type="button"
                      onClick={() => generateEaziPrintsHandoff(shop)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#fff7ed] hover:bg-[#ffedd5] text-[#c2410c] font-semibold cursor-pointer"
                    >
                      <KeyRound className="h-3 w-3" />
                      Sign Token
                    </button>
                    <Link
                      href={`/${shop.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1d4ed8] text-white font-semibold"
                    >
                      <ExternalLink className="h-3 w-3" />
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "orders" && (
        <div className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#e2e8f0] bg-[#f8f9fb] text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Shop</th>
                <th className="py-3 px-4">Plan & Amount</th>
                <th className="py-3 px-4">Shipping</th>
                <th className="py-3 px-4 text-right">Fulfillment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0] text-xs">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#f8f9fb]">
                  <td className="py-3.5 px-4 font-mono-code font-bold text-[#0f172a]">
                    <div className="flex items-center gap-1.5">
                      <Package className="h-3.5 w-3.5 text-[#1d4ed8]" />
                      {order.id}
                    </div>
                    <div className="text-[10px] text-[#64748b] font-normal">
                      {order.paymentId}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-[#0f172a]">
                      {order.shopName}
                    </div>
                    <div className="font-mono-code text-[#1d4ed8]">
                      /{order.slug}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-mono-code font-bold text-[#0f172a]">
                      ₹{order.amountInr}
                    </div>
                    <div className="text-[11px] text-[#64748b] uppercase">
                      {order.plan.replace(/_/g, " ")}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 max-w-xs text-[#475569]">
                    {order.shippingAddress || "Digital Only"}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateOrder(order.id, e.target.value as OrderStatus)
                      }
                      className="px-2.5 py-1.5 rounded-lg border border-[#cbd5e1] bg-[#ffffff] text-xs font-semibold text-[#0f172a]"
                    >
                      <option value="pending">Pending</option>
                      <option value="printing">Printing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
