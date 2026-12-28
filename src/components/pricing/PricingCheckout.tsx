"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, IndianRupee, ShieldCheck, X, CheckCircle2 } from "lucide-react";
import { PLANS, PlanDefinition } from "@/types/eaziqr";

export function PricingCheckout() {
  const [selectedPlan, setSelectedPlan] = useState<PlanDefinition | null>(null);
  const [slug, setSlug] = useState("malabar-bakes");
  const [shopName, setShopName] = useState("Malabar Bakes & Cafe");
  const [email, setEmail] = useState("owner@malabarbakes.in");
  const [phone, setPhone] = useState("+919847012345");
  const [address, setAddress] = useState("MG Road, Ernakulam, Kochi 682011");
  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState<{
    orderId: string;
    paymentId: string;
    planName: string;
  } | null>(null);
  const [error, setError] = useState("");

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;
    setLoading(true);
    setError("");
    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          slug,
          customAmountInr: selectedPlan.amountInr,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || "Order failed");

      // In production with Razorpay script loaded, open Razorpay modal;
      // in sandbox mode, verify immediately for seamless local testing.
      const verifyRes = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: orderData.mode,
          razorpay_order_id: orderData.orderId,
          razorpay_payment_id: `pay_upi_${Date.now()}`,
          planId: selectedPlan.id,
          slug,
          shopName,
          ownerEmail: email,
          phone,
          shippingAddress: selectedPlan.includesPhysical ? address : undefined,
          amountInr: selectedPlan.amountInr,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) throw new Error(verifyData.error || "Verify failed");

      setReceipt({
        orderId: verifyData.order.id,
        paymentId: verifyData.order.paymentId,
        planName: selectedPlan.name,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#dbeafe] text-[#1e40af] text-xs font-semibold">
          <IndianRupee className="h-3.5 w-3.5" />
          Simple Indian Pricing • UPI Enabled via Razorpay
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0f172a] font-heading tracking-tight">
          Built for Local Shops. Priced for Every Counter.
        </h1>
        <p className="text-sm sm:text-base text-[#475569]">
          Start digital in 2 minutes or order a laser-printed Acrylic / NFC+QR
          standee delivered anywhere in India.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {PLANS.map((plan) => {
          const isPopular = plan.badge === "Most Popular";
          return (
            <div
              key={plan.id}
              className={`rounded-2xl border p-6 flex flex-col justify-between bg-[#ffffff] ${
                isPopular
                  ? "border-[#1d4ed8] ring-2 ring-[#1d4ed8]/15 shadow-sm"
                  : "border-[#e2e8f0]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-lg font-bold text-[#0f172a] font-heading">
                    {plan.name}
                  </h2>
                  {plan.badge && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#dbeafe] text-[#1e40af]">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold font-mono-code text-[#0f172a]">
                    ₹{plan.amountInr}
                  </span>
                  <span className="text-xs text-[#64748b]">{plan.period}</span>
                </div>
                <div className="text-[11px] font-mono-code text-[#64748b] mt-0.5">
                  Tier range: {plan.priceRange}
                </div>

                <p className="text-xs text-[#475569] mt-3 leading-relaxed">
                  {plan.description}
                </p>

                <ul className="mt-4 space-y-2">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2 text-xs text-[#0f172a]"
                    >
                      <Check className="h-4 w-4 text-[#1d4ed8] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedPlan(plan);
                  setReceipt(null);
                  setError("");
                }}
                className={`mt-6 w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isPopular
                    ? "bg-[#1d4ed8] hover:bg-[#2563eb] text-white"
                    : "bg-[#f1f5f9] hover:bg-[#dbeafe] text-[#0f172a] hover:text-[#1e40af]"
                }`}
              >
                Pay ₹{plan.amountInr} via UPI
              </button>
            </div>
          );
        })}
      </div>

      {/* Checkout Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 bg-[#0f172a]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#ffffff] rounded-2xl border border-[#e2e8f0] w-full max-w-md p-6 shadow-xl relative">
            <button
              type="button"
              onClick={() => setSelectedPlan(null)}
              className="absolute right-4 top-4 p-1.5 rounded-lg text-[#64748b] hover:bg-[#f1f5f9]"
              aria-label="Close checkout"
            >
              <X className="h-5 w-5" />
            </button>

            {receipt ? (
              <div className="text-center space-y-3 py-4">
                <CheckCircle2 className="h-12 w-12 text-[#1d4ed8] mx-auto" />
                <h3 className="text-xl font-bold text-[#0f172a] font-heading">
                  Order Confirmed!
                </h3>
                <p className="text-xs text-[#475569]">
                  {receipt.planName} activated for{" "}
                  <span className="font-mono-code font-semibold">/{slug}</span>
                </p>
                <div className="bg-[#f8f9fb] rounded-xl border border-[#e2e8f0] p-3 text-xs font-mono-code text-[#0f172a] space-y-1">
                  <div>Order ID: {receipt.orderId}</div>
                  <div>Payment ID: {receipt.paymentId}</div>
                </div>
                <div className="pt-2 flex gap-2 justify-center">
                  <Link
                    href="/admin"
                    className="px-4 py-2 rounded-xl bg-[#f1f5f9] text-xs font-semibold text-[#0f172a]"
                  >
                    View in Admin
                  </Link>
                  <Link
                    href={`/dashboard?slug=${slug}`}
                    className="px-4 py-2 rounded-xl bg-[#1d4ed8] text-xs font-semibold text-white"
                  >
                    Open Editor
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCheckout} className="space-y-3.5">
                <div>
                  <div className="text-xs font-semibold text-[#1d4ed8] uppercase">
                    Razorpay UPI Checkout
                  </div>
                  <h3 className="text-lg font-bold text-[#0f172a] font-heading">
                    {selectedPlan.name} — ₹{selectedPlan.amountInr}
                  </h3>
                </div>

                {error && (
                  <div className="p-2.5 rounded-xl bg-[#fee2e2] text-[#dc2626] text-xs font-semibold">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] mb-1">
                      Shop Slug
                    </label>
                    <input
                      required
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-xs font-mono-code"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] mb-1">
                      Phone / WhatsApp
                    </label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Shop Name
                  </label>
                  <input
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Owner Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-xs"
                  />
                </div>

                {selectedPlan.includesPhysical && (
                  <div>
                    <label className="block text-xs font-semibold text-[#475569] mb-1">
                      Standee Shipping Address
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#cbd5e1] text-xs"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-xl bg-[#1d4ed8] hover:bg-[#2563eb] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {loading
                    ? "Processing UPI Payment..."
                    : `Complete UPI Payment (₹${selectedPlan.amountInr})`}
                </button>
                <p className="text-[11px] text-[#64748b] flex items-center justify-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#1d4ed8]" />
                  Supports GPay, PhonePe, Paytm & BHIM UPI
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
