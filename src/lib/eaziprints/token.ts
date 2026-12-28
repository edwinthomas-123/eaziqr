import crypto from "crypto";

const DEFAULT_DEV_SECRET = "eaziprints-dev-hmac-secret-change-in-prod";

function getSigningSecret(): string {
  return process.env.EAZIPRINTS_SIGNING_SECRET || DEFAULT_DEV_SECRET;
}

export interface EaziPrintsTokenPayload {
  slug: string;
  uid: string;
  exp: number; // Unix timestamp (seconds)
}

/**
 * Generates a signed URL-safe token for verified EaziPrints print-shop owners
 * arriving from the EaziPrints dashboard.
 */
export function signEaziPrintsToken(payload: EaziPrintsTokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

/**
 * Verifies an EaziPrints handoff token using constant-time comparison.
 */
export function verifyEaziPrintsToken(token: string): EaziPrintsTokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(encoded)
      .digest("base64url");

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as EaziPrintsTokenPayload;

    if (!payload.slug || !payload.uid || typeof payload.exp !== "number") {
      return null;
    }
    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.exp < nowSec) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}
