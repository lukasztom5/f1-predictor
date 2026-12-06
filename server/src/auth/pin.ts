import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 32;

export function hashPin(pin: string): string {
  const salt = Buffer.from(randomBytes(16));
  const hash = scryptSync(pin, salt, KEY_LENGTH);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function verifyPin(pin: string, stored: string): boolean {
  const [saltHex, hashHex] = stored.split(":");
  const hash = scryptSync(pin, Buffer.from(saltHex, "hex"), KEY_LENGTH);
  return timingSafeEqual(hash, Buffer.from(hashHex, "hex"));
}