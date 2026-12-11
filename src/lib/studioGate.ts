import crypto from "crypto";

export const STUDIO_GATE_COOKIE = "ctd_studio_gate";
const GATE_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

function getGateSecret(): string {
  return process.env.ADMIN_SECRET_PASSWORD || "local-dev-studio-gate-secret";
}

export function createGateToken(): string {
  const expiresAt = String(Date.now() + GATE_TTL_MS);
  const sig = crypto.createHmac("sha256", getGateSecret()).update(expiresAt).digest("hex");
  return `${expiresAt}.${sig}`;
}

export function verifyGateToken(token?: string | null): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [expiresAtStr, providedSig] = parts;
  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return false;
  }

  const expectedSig = crypto
    .createHmac("sha256", getGateSecret())
    .update(expiresAtStr)
    .digest("hex");

  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}
