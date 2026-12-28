import { randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = /** @type {(password: string, salt: Buffer, length: number, options: import("node:crypto").ScryptOptions) => Promise<Buffer>} */ (
  promisify(scrypt)
);
const COST = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const LENGTH = 32;

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 200;

// Tanpa huruf dan angka yang mirip, supaya mudah dibaca.
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";

/** Password acak untuk akun baru atau yang di-reset. */
export const newPassword = () =>
  Array.from({ length: 10 }, () => LETTERS[randomInt(LETTERS.length)]).join("");

/** @param {string} password */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await derive(password, salt, LENGTH, COST);
  return `scrypt$${COST.N}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

/**
 * @param {string} password
 * @param {string} stored
 */
export async function verifyPassword(password, stored) {
  const [scheme, cost, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !cost || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await derive(
    password,
    Buffer.from(salt, "base64"),
    expected.length,
    { ...COST, N: Number(cost) },
  );
  return timingSafeEqual(actual, expected);
}
