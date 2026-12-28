import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { type CurrentUser, findUserByHash } from "./auth";
import { query } from "./db";

/** Tautan file berlaku satu jam, lalu harus dibuka lagi dari aplikasi. */
const LINK_MS = 60 * 60 * 1000;

/** Bagian API yang menyediakan file. */
type Section =
  | "regulations"
  | "payslips"
  | "documents"
  | "attachments"
  | "leave";

const sign = (
  tokenHash: Buffer,
  section: Section,
  id: number,
  expires: number,
) =>
  createHmac("sha256", tokenHash)
    .update(`${section}.${id}.${expires}`)
    .digest();

/**
 * Tautan untuk aplikasi PDF di HP, yang tidak bisa mengirim token login.
 * Ditandatangani dengan sesi pengguna, jadi ikut mati saat ia keluar.
 */
export function fileLink(user: CurrentUser, section: Section, id: number) {
  const expires = Date.now() + LINK_MS;
  const params = new URLSearchParams({
    u: String(user.userId),
    e: String(expires),
    s: sign(user.tokenHash, section, id, expires).toString("base64url"),
  });
  return `${section}/${id}/file?${params}`;
}

/** Pemilik tautan, atau null kalau tautannya salah atau sudah lewat waktu. */
export async function userFromLink(
  section: Section,
  id: number,
  params: URLSearchParams,
) {
  const userId = Number(params.get("u"));
  const expires = Number(params.get("e"));
  const signature = Buffer.from(params.get("s") ?? "", "base64url");
  if (!Number.isSafeInteger(userId) || !(expires > Date.now())) return null;
  const sessions = await query<{ hash: Buffer }>(
    "SELECT token_hash AS hash FROM sessions WHERE user_id = ? AND expires_at > ?",
    [userId, new Date()],
  );
  const session = sessions.find(({ hash }) => {
    const expected = sign(hash, section, id, expires);
    return (
      expected.length === signature.length &&
      timingSafeEqual(expected, signature)
    );
  });
  return session ? findUserByHash(session.hash) : null;
}

export const expiredLink = () =>
  new Response("Tautan sudah tidak berlaku. Buka lagi dari aplikasi.", {
    status: 403,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
