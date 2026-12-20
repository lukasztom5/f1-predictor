import { createHmac, timingSafeEqual } from "node:crypto";

const TOKEN_LIFETIME_MS = 60 * 60 * 1000;

type VerifyResult =
  | { ok: true; playerId: number }
  | { ok: false; reason: "invalid" | "expired" };

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createToken(playerId: number, secret: string, now: number): string {
  const data = { playerId, expiresAt: now + TOKEN_LIFETIME_MS };
  const payload = Buffer.from(JSON.stringify(data)).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

export function verifyToken(token: string, secret: string, now: number): VerifyResult {
  const parts = token.split(".");
  const [payload, signature] = parts;
  if (parts.length !== 2 || payload === undefined || signature === undefined) {
    return { ok: false, reason: "invalid" };
  }

  const expected = Buffer.from(sign(payload, secret));
  const actual = Buffer.from(signature);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    return { ok: false, reason: "invalid" };
  }

  // The signature is valid, so the payload was created by `createToken`.
  // No further checks are needed.
  const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
    playerId: number;
    expiresAt: number;
  };

  if (now >= data.expiresAt) {
    return { ok: false, reason: "expired" };
  }
  return { ok: true, playerId: data.playerId };

}