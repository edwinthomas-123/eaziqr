import fs from "fs/promises";
import path from "path";
import {
  EaziQRStoreData,
  ShopAnalytics,
  ShopConfig,
  StandeeOrder,
  OrderStatus,
  PlanId,
} from "@/types/eaziqr";
import { createSeedData } from "./seed";
import { analyticsBatcher, BufferedDelta } from "@/lib/analytics/batcher";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_FILE = path.join(DATA_DIR, "eaziqr-store.json");

let writeQueue: Promise<void> = Promise.resolve();

async function ensureStoreFile(): Promise<EaziQRStoreData> {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    return JSON.parse(raw) as EaziQRStoreData;
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const seed = createSeedData();
    await fs.writeFile(STORE_FILE, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

async function writeStoreFile(data: EaziQRStoreData): Promise<void> {
  const nextWrite = writeQueue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpFile = `${STORE_FILE}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(data, null, 2), "utf8");
    await fs.rename(tmpFile, STORE_FILE);
  });
  writeQueue = nextWrite.catch(() => {});
  return nextWrite;
}

export function isShopOpenNow(shop: ShopConfig): boolean {
  if (shop.hours.mode === "force_open") return true;
  if (shop.hours.mode === "force_closed") return false;

  // Compute in IST (Asia/Kolkata, UTC+5:30)
  const nowUtc = new Date();
  const istMs = nowUtc.getTime() + 5.5 * 60 * 60 * 1000;
  const ist = new Date(istMs);
  const day = ist.getUTCDay();
  if (shop.hours.closedDays?.includes(day)) return false;

  const hh = String(ist.getUTCHours()).padStart(2, "0");
  const mm = String(ist.getUTCMinutes()).padStart(2, "0");
  const current = `${hh}:${mm}`;
  return current >= shop.hours.openTime && current <= shop.hours.closeTime;
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

export async function getShopBySlug(slug: string): Promise<ShopConfig | null> {
  const store = await ensureStoreFile();
  return store.shops[slug] || null;
}

export async function listAllShops(): Promise<ShopConfig[]> {
  const store = await ensureStoreFile();
  return Object.values(store.shops).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );
}

export async function listShopsByOwner(ownerUid: string): Promise<ShopConfig[]> {
  const shops = await listAllShops();
  return shops.filter((s) => s.ownerUid === ownerUid);
}

export async function saveShop(shop: ShopConfig): Promise<ShopConfig> {
  const store = await ensureStoreFile();
  const cleanSlug = sanitizeSlug(shop.slug);
  if (!cleanSlug) {
    throw new Error("Invalid shop slug");
  }

  // Enforce private EaziPrints rule: normal shops cannot enable print_upload
  const sanitizedBlocks = shop.eaziprintsVerified
    ? shop.blocks
    : shop.blocks.filter((b) => b.type !== "print_upload");

  const updated: ShopConfig = {
    ...shop,
    slug: cleanSlug,
    blocks: sanitizedBlocks,
    updatedAt: new Date().toISOString(),
  };

  store.shops[cleanSlug] = updated;
  if (!store.analytics[cleanSlug]) {
    store.analytics[cleanSlug] = {
      slug: cleanSlug,
      totalScans: 0,
      nfcScans: 0,
      blockClicks: {},
      lastUpdatedAt: new Date().toISOString(),
    };
  }
  await writeStoreFile(store);
  return updated;
}

export async function renameShopSlug(
  oldSlug: string,
  newSlug: string
): Promise<ShopConfig> {
  const store = await ensureStoreFile();
  const cleanNew = sanitizeSlug(newSlug);
  if (!cleanNew) throw new Error("Invalid new slug");
  if (store.shops[cleanNew]) throw new Error("Target slug already exists");
  const existing = store.shops[oldSlug];
  if (!existing) throw new Error("Shop not found");

  const updated: ShopConfig = {
    ...existing,
    slug: cleanNew,
    updatedAt: new Date().toISOString(),
  };
  delete store.shops[oldSlug];
  store.shops[cleanNew] = updated;

  if (store.analytics[oldSlug]) {
    store.analytics[cleanNew] = {
      ...store.analytics[oldSlug],
      slug: cleanNew,
    };
    delete store.analytics[oldSlug];
  }
  store.orders = store.orders.map((o) =>
    o.slug === oldSlug ? { ...o, slug: cleanNew } : o
  );

  await writeStoreFile(store);
  return updated;
}

export async function getShopAnalytics(slug: string): Promise<ShopAnalytics> {
  const store = await ensureStoreFile();
  const stored: ShopAnalytics = store.analytics[slug] || {
    slug,
    totalScans: 0,
    nfcScans: 0,
    blockClicks: {},
    lastUpdatedAt: new Date().toISOString(),
  };
  return analyticsBatcher.mergeWithStored(stored);
}

export async function flushAnalyticsDeltas(
  deltas: Record<string, BufferedDelta>
): Promise<void> {
  const store = await ensureStoreFile();
  const now = new Date().toISOString();

  for (const [slug, delta] of Object.entries(deltas)) {
    const existing = store.analytics[slug] || {
      slug,
      totalScans: 0,
      nfcScans: 0,
      blockClicks: {},
      lastUpdatedAt: now,
    };
    existing.totalScans += delta.scans;
    existing.nfcScans += delta.nfcScans;
    for (const [blockId, count] of Object.entries(delta.clicks)) {
      existing.blockClicks[blockId] =
        (existing.blockClicks[blockId] || 0) + count;
    }
    existing.lastUpdatedAt = now;
    store.analytics[slug] = existing;
  }

  await writeStoreFile(store);
}

export async function listOrders(): Promise<StandeeOrder[]> {
  const store = await ensureStoreFile();
  return [...store.orders].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export async function createOrder(
  order: Omit<StandeeOrder, "id" | "createdAt" | "updatedAt">
): Promise<StandeeOrder> {
  const store = await ensureStoreFile();
  const now = new Date().toISOString();
  const created: StandeeOrder = {
    ...order,
    id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: now,
    updatedAt: now,
  };
  store.orders.unshift(created);

  // If shop exists, update its plan and extend expiry by 1 year
  const shop = store.shops[order.slug];
  if (shop) {
    const baseTime = Math.max(
      Date.now(),
      new Date(shop.expiresAt || Date.now()).getTime()
    );
    const nextExpiry = new Date(
      baseTime + 365 * 24 * 60 * 60 * 1000
    ).toISOString();
    shop.plan = order.plan === "renewal" ? shop.plan : order.plan;
    shop.active = true;
    shop.expiresAt = nextExpiry;
    shop.updatedAt = now;
  }

  await writeStoreFile(store);
  return created;
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<StandeeOrder | null> {
  const store = await ensureStoreFile();
  const idx = store.orders.findIndex((o) => o.id === orderId);
  if (idx === -1) return null;
  store.orders[idx] = {
    ...store.orders[idx],
    status,
    updatedAt: new Date().toISOString(),
  };
  await writeStoreFile(store);
  return store.orders[idx];
}

export async function renewShopSubscription(
  slug: string,
  years = 1,
  plan?: PlanId
): Promise<ShopConfig | null> {
  const store = await ensureStoreFile();
  const shop = store.shops[slug];
  if (!shop) return null;
  const baseTime = Math.max(
    Date.now(),
    new Date(shop.expiresAt || Date.now()).getTime()
  );
  shop.expiresAt = new Date(
    baseTime + years * 365 * 24 * 60 * 60 * 1000
  ).toISOString();
  if (plan) shop.plan = plan;
  shop.active = true;
  shop.updatedAt = new Date().toISOString();
  await writeStoreFile(store);
  return shop;
}
