import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createOrder } from "@/lib/storage/repository";
import { PLANS, PlanId } from "@/types/eaziqr";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      mode: "razorpay" | "sandbox";
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature?: string;
      planId: PlanId;
      slug: string;
      shopName: string;
      ownerEmail: string;
      phone: string;
      shippingAddress?: string;
      amountInr?: number;
    };

    const plan = PLANS.find((p) => p.id === body.planId);
    if (!plan) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    if (body.mode === "razorpay") {
      const keySecret = process.env.RAZORPAY_KEY_SECRET;
      if (!keySecret || !body.razorpay_signature) {
        return NextResponse.json(
          { error: "Missing Razorpay signature" },
          { status: 400 }
        );
      }
      const expected = crypto
        .createHmac("sha256", keySecret)
        .update(`${body.razorpay_order_id}|${body.razorpay_payment_id}`)
        .digest("hex");

      if (expected !== body.razorpay_signature) {
        return NextResponse.json(
          { error: "Invalid Razorpay payment signature" },
          { status: 400 }
        );
      }
    }

    const order = await createOrder({
      slug: body.slug,
      shopName: body.shopName,
      ownerEmail: body.ownerEmail,
      phone: body.phone,
      plan: body.planId,
      amountInr: body.amountInr || plan.amountInr,
      status: plan.includesPhysical ? "pending" : "delivered",
      paymentId: body.razorpay_payment_id || `pay_sandbox_${Date.now()}`,
      razorpayOrderId: body.razorpay_order_id,
      shippingAddress: body.shippingAddress,
    });

    revalidatePath(`/${body.slug}`);
    return NextResponse.json({ ok: true, order });
  } catch {
    return NextResponse.json(
      { error: "Payment verification failed" },
      { status: 400 }
    );
  }
}
