import { NextRequest, NextResponse } from "next/server";
import { PLANS, PlanId } from "@/types/eaziqr";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      planId: PlanId;
      slug: string;
      customAmountInr?: number;
    };

    const plan = PLANS.find((p) => p.id === body.planId);
    if (!plan) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    const amountInr = body.customAmountInr || plan.amountInr;
    const amountPaise = amountInr * 100;

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keyId && keySecret) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: "INR",
          receipt: `eaziqr_${body.slug}_${Date.now()}`,
          notes: {
            slug: body.slug,
            plan: body.planId,
          },
        }),
      });

      if (!rzpRes.ok) {
        const errText = await rzpRes.text();
        return NextResponse.json(
          { error: `Razorpay error: ${errText}` },
          { status: 502 }
        );
      }

      const order = await rzpRes.json();
      return NextResponse.json({
        mode: "razorpay",
        keyId,
        orderId: order.id,
        amountPaise,
        amountInr,
        currency: "INR",
      });
    }

    // Sandbox mode when Razorpay keys are not configured
    return NextResponse.json({
      mode: "sandbox",
      keyId: "rzp_test_sandbox",
      orderId: `order_sandbox_${Date.now()}`,
      amountPaise,
      amountInr,
      currency: "INR",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 400 }
    );
  }
}
