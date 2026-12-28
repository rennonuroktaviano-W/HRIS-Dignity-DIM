import "server-only";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { ownerCookie } from "@/lib/config";
import { runAction } from "../admin/action";
import { cookieOptions } from "../admin/session";
import { invalid } from "../api";
import {
  ADMIN_SESSION_HOURS,
  checkPassword,
  hashToken,
  newToken,
  recordSuccess,
} from "../auth";
import { execute, query } from "../db";
import { hashPassword, isPin, verifyPassword } from "../password.mjs";

export type Owner = { id: number; name: string; tokenHash: Buffer };

export const findOwner = cache(async (): Promise<Owner | null> => {
  // Masa berlaku sesi bergantung pada jam, jadi tidak boleh dimuat lebih dulu.
  await connection();
  const token = (await cookies()).get(ownerCookie)?.value;
  if (!token) return null;
  const tokenHash = hashToken(token);
  const [owner] = await query<{ id: number; name: string }>(
    `SELECT o.id, o.name FROM superadmin_sessions s
     JOIN superadmin o ON o.id = s.superadmin_id AND o.is_active
     WHERE s.token_hash = ? AND s.expires_at > ?`,
    [tokenHash, new Date()],
  );
  return owner ? { ...owner, tokenHash } : null;
});

/** Pemilik Dignity yang sedang masuk. Panggil di setiap halaman dan aksi. */
export async function requireOwner() {
  return (await findOwner()) ?? redirect("/pemilik/masuk");
}

/** Memeriksa pemilik, menjalankan perubahan, lalu menyegarkan halaman. */
export function runOwnerAction<T extends object>(
  action: (owner: Owner) => Promise<T | void>,
) {
  return runAction<T>(async () => {
    const result = await action(await requireOwner());
    revalidatePath("/pemilik", "layout");
    return result;
  });
}

export async function startOwnerSession(pin: string) {
  const now = new Date();
  const [found] = await query<{ id: number; password_hash: string }>(
    `SELECT id, password_hash FROM superadmin
     WHERE is_active ORDER BY id LIMIT 1`,
  );
  const { id } = await checkPassword("superadmin", found, pin, now);
  await recordSuccess("superadmin", id, now);
  await execute(
    "DELETE FROM superadmin_sessions WHERE superadmin_id = ? AND expires_at < ?",
    [id, now],
  );
  const token = newToken();
  await execute(
    `INSERT INTO superadmin_sessions (token_hash, superadmin_id, expires_at)
     VALUES (?, ?, ?)`,
    [
      hashToken(token),
      id,
      new Date(now.getTime() + ADMIN_SESSION_HOURS * 3_600_000),
    ],
  );
  (await cookies()).set(ownerCookie, token, cookieOptions);
}

export async function endOwnerSession() {
  const owner = await findOwner();
  if (owner) {
    await execute("DELETE FROM superadmin_sessions WHERE token_hash = ?", [
      owner.tokenHash,
    ]);
  }
  (await cookies()).delete(ownerCookie);
}

export async function changeOwnerPin(
  owner: Owner,
  current: string,
  next: string,
) {
  if (!isPin(next)) throw invalid("PIN baru harus 4 angka");
  const [row] = await query<{ password_hash: string }>(
    "SELECT password_hash FROM superadmin WHERE id = ?",
    [owner.id],
  );
  if (!(await verifyPassword(current, row.password_hash))) {
    throw invalid("PIN sekarang tidak cocok");
  }
  await execute("UPDATE superadmin SET password_hash = ? WHERE id = ?", [
    await hashPassword(next),
    owner.id,
  ]);
  // Komputer lain harus masuk lagi dengan PIN baru.
  await execute(
    "DELETE FROM superadmin_sessions WHERE superadmin_id = ? AND token_hash <> ?",
    [owner.id, owner.tokenHash],
  );
}
