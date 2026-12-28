import { randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = /** @type {(password: string, salt: Buffer, length: number, options: import("node:crypto").ScryptOptions) => Promise<Buffer>} */ (
  promisify(scrypt)
);
const COST = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const LENGTH = 32;

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 200;

/**
 * PIN pemilik Dignity: tepat 4 angka.
 * @param {unknown} value
 * @returns {value is string}
 */
export const isPin = (value) =>
  typeof value === "string" && /^\d{4}$/.test(value);

/**
 * Password 8 angka untuk akun baru atau yang di-reset. Angka pertama bukan nol,
 * supaya tidak hilang saat daftarnya dibuka di Excel.
 */
export const newPassword = () => String(randomInt(10_000_000, 100_000_000));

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
