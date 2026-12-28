import { NextRequest, NextResponse } from "next/server";
import { analyticsBatcher } from "@/lib/analytics/batcher";
import { flushAnalyticsDeltas } from "@/lib/storage/repository";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      slug?: string;
      type?: "scan" | "click";
      blockId?: string;
      isNfc?: boolean;
    };

    if (!body.slug || !body.type) {
      return NextResponse.json({ error: "Missing slug or type" }, { status: 400 });
    }

    if (body.type === "scan") {
      analyticsBatcher.recordScan(body.slug, Boolean(body.isNfc));
    } else if (body.type === "click" && body.blockId) {
      analyticsBatcher.recordClick(body.slug, body.blockId);
    }

    if (analyticsBatcher.shouldFlush()) {
      await analyticsBatcher.flush(flushAnalyticsDeltas);
    }

    return NextResponse.json({ ok: true }, { status: 202 });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
