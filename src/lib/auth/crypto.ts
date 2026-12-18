// Pure crypto helpers for passcodes and signed session tokens.
// Relative/node imports only — this module is unit-tested directly by Node.
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const SCRYPT_KEYLEN = 64;
const PASSCODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function hashPasscode(passcode: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(passcode, salt, SCRYPT_KEYLEN);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPasscode(passcode: string, stored: string): boolean {
  const parts = typeof stored === "string" ? stored.split("$") : [];
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  if (!/^[0-9a-f]{32}$/.test(parts[1]) || !/^[0-9a-f]{128}$/.test(parts[2])) return false;
  const expected = Buffer.from(parts[2], "hex");
  const actual = scryptSync(passcode, Buffer.from(parts[1], "hex"), SCRYPT_KEYLEN);
  return timingSafeEqual(expected, actual);
}

function hmac(data: string, secret: string): string {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

export function signToken(
  payload: Record<string, unknown>,
  secret: string,
  ttlSeconds: number,
  now: number = Date.now()
): string {
  const body = Buffer.from(
    JSON.stringify({ ...payload, exp: now + ttlSeconds * 1000 })
  ).toString("base64url");
  return `${body}.${hmac(body, secret)}`;
}

export function verifyToken<T = Record<string, unknown>>(
  token: string | undefined,
  secret: string,
  now: number = Date.now()
): T | null {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = Buffer.from(hmac(body, secret));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf-8"));
    if (!payload || typeof payload.exp !== "number" || payload.exp < now) return null;
    return payload as T;
  } catch {
    return null;
  }
}

export function generatePasscode(): string {
  const bytes = randomBytes(8);
  let out = "";
  for (let i = 0; i < 8; i++) out += PASSCODE_ALPHABET[bytes[i] % PASSCODE_ALPHABET.length];
  return out;
}
