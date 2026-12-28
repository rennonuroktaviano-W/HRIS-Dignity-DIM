import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { type CurrentUser, findUserByHash } from "./auth";
import { query } from "./db";
import { toLocal } from "./time";

/** Tautan file berlaku satu jam, lalu harus dibuka lagi dari aplikasi. */
const LINK_MS = 60 * 60 * 1000;

export async function listRegulations(user: CurrentUser) {
  const rows = await query<{
    id: number;
    title: string;
    size: number;
    created_at: Date;
  }>(
    `SELECT id, title, file_size AS size, created_at
     FROM company_regulations WHERE company_id = ? ORDER BY title`,
    [user.companyId],
  );
  return rows.map(({ created_at, ...row }) => ({
    ...row,
    addedAt: toLocal(created_at, user.timezone),
  }));
}

export async function findRegulation(user: CurrentUser, id: number) {
  const [row] = await query<{ title: string; path: string }>(
    `SELECT title, file_path AS path FROM company_regulations
     WHERE id = ? AND company_id = ?`,
    [id, user.companyId],
  );
  return row ?? null;
}

const sign = (tokenHash: Buffer, id: number, expires: number) =>
  createHmac("sha256", tokenHash).update(`peraturan.${id}.${expires}`).digest();

/**
 * Tautan untuk aplikasi PDF di HP, yang tidak bisa mengirim token login.
 * Ditandatangani dengan sesi pengguna, jadi ikut mati saat ia keluar.
 */
export function regulationLink(user: CurrentUser, id: number) {
  const expires = Date.now() + LINK_MS;
  const params = new URLSearchParams({
    u: String(user.userId),
    e: String(expires),
    s: sign(user.tokenHash, id, expires).toString("base64url"),
  });
  return `regulations/${id}/file?${params}`;
}

/** Pemilik tautan, atau null kalau tautannya salah atau sudah lewat waktu. */
export async function userFromLink(id: number, params: URLSearchParams) {
  const userId = Number(params.get("u"));
  const expires = Number(params.get("e"));
  const signature = Buffer.from(params.get("s") ?? "", "base64url");
  if (!Number.isSafeInteger(userId) || !(expires > Date.now())) return null;
  const sessions = await query<{ hash: Buffer }>(
    "SELECT token_hash AS hash FROM sessions WHERE user_id = ? AND expires_at > ?",
    [userId, new Date()],
  );
  const session = sessions.find(({ hash }) => {
    const expected = sign(hash, id, expires);
    return (
      expected.length === signature.length &&
      timingSafeEqual(expected, signature)
    );
  });
  return session ? findUserByHash(session.hash) : null;
}
