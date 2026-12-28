import { ShopAnalytics } from "@/types/eaziqr";

interface BufferedDelta {
  scans: number;
  nfcScans: number;
  clicks: Record<string, number>;
}

type FlushCallback = (deltas: Record<string, BufferedDelta>) => Promise<void>;

/**
 * Write-coalescing in-memory analytics buffer.
 * Keeps DB writes near zero even during high-volume QR scan bursts.
 */
class AnalyticsBatcher {
  private buffer: Record<string, BufferedDelta> = {};
  private pendingEvents = 0;
  private lastFlushAt = Date.now();
  private flushing = false;
  private readonly flushIntervalMs = 30_000;
  private readonly flushThreshold = 20;

  recordScan(slug: string, isNfc = false) {
    if (!this.buffer[slug]) {
      this.buffer[slug] = { scans: 0, nfcScans: 0, clicks: {} };
    }
    this.buffer[slug].scans += 1;
    if (isNfc) {
      this.buffer[slug].nfcScans += 1;
    }
    this.pendingEvents += 1;
  }

  recordClick(slug: string, blockId: string) {
    if (!this.buffer[slug]) {
      this.buffer[slug] = { scans: 0, nfcScans: 0, clicks: {} };
    }
    this.buffer[slug].clicks[blockId] = (this.buffer[slug].clicks[blockId] || 0) + 1;
    this.pendingEvents += 1;
  }

  shouldFlush(): boolean {
    if (this.pendingEvents === 0) return false;
    return (
      this.pendingEvents >= this.flushThreshold ||
      Date.now() - this.lastFlushAt >= this.flushIntervalMs
    );
  }

  getBufferedForShop(slug: string): BufferedDelta | undefined {
    return this.buffer[slug];
  }

  mergeWithStored(stored: ShopAnalytics): ShopAnalytics {
    const delta = this.buffer[stored.slug];
    if (!delta) return stored;
    const mergedClicks = { ...stored.blockClicks };
    for (const [k, v] of Object.entries(delta.clicks)) {
      mergedClicks[k] = (mergedClicks[k] || 0) + v;
    }
    return {
      ...stored,
      totalScans: stored.totalScans + delta.scans,
      nfcScans: stored.nfcScans + delta.nfcScans,
      blockClicks: mergedClicks,
    };
  }

  async flush(persist: FlushCallback, force = false): Promise<void> {
    if (this.flushing || this.pendingEvents === 0) return;
    if (!force && !this.shouldFlush()) return;

    this.flushing = true;
    const snapshot = this.buffer;
    this.buffer = {};
    this.pendingEvents = 0;
    this.lastFlushAt = Date.now();

    try {
      await persist(snapshot);
    } catch (err) {
      // Restore deltas on failure so no counts are lost
      for (const [slug, d] of Object.entries(snapshot)) {
        if (!this.buffer[slug]) {
          this.buffer[slug] = d;
        } else {
          this.buffer[slug].scans += d.scans;
          this.buffer[slug].nfcScans += d.nfcScans;
          for (const [k, v] of Object.entries(d.clicks)) {
            this.buffer[slug].clicks[k] = (this.buffer[slug].clicks[k] || 0) + v;
          }
        }
        this.pendingEvents += d.scans;
      }
      console.error("Analytics flush failed:", err);
    } finally {
      this.flushing = false;
    }
  }
}

const globalForBatcher = globalThis as unknown as {
  __eaziqrAnalyticsBatcher?: AnalyticsBatcher;
};

export const analyticsBatcher =
  globalForBatcher.__eaziqrAnalyticsBatcher || new AnalyticsBatcher();

if (process.env.NODE_ENV !== "production") {
  globalForBatcher.__eaziqrAnalyticsBatcher = analyticsBatcher;
}

export type { BufferedDelta };
