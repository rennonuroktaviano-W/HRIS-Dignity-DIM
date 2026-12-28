import "server-only";
import { AVATARS } from "../avatars";
import { choice } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query, transaction } from "./db";
import { removeUpload, saveUpload } from "./uploads";

const AVATAR = "avatar/";

/**
 * Kolom `picture` dari karyawan bernama `e`: `avatar/nama`, `photo/id?v=versi`,
 * atau kosong. Lokasi filenya sendiri tidak pernah dikirim keluar.
 */
export const PICTURE = `IF(e.picture LIKE '${AVATAR}%', e.picture,
  CONCAT('photo/', e.id, '?v=', LEFT(MD5(e.picture), 8))) AS picture`;

async function change(user: CurrentUser, picture: string | null) {
  const old = await transaction(async (db) => {
    const [row] = await query<{ picture: string | null }>(
      "SELECT picture FROM employees WHERE id = ? FOR UPDATE",
      [user.employeeId],
      db,
    );
    await execute(
      "UPDATE employees SET picture = ? WHERE id = ?",
      [picture, user.employeeId],
      db,
    );
    return row.picture;
  });
  if (old && !old.startsWith(AVATAR)) {
    await removeUpload(old).catch((error) =>
      console.error("Foto lama belum terhapus", error),
    );
  }
  const [row] = await query<{ picture: string | null }>(
    `SELECT ${PICTURE} FROM employees e WHERE e.id = ?`,
    [user.employeeId],
  );
  return row;
}

export const chooseAvatar = (user: CurrentUser, name: unknown) =>
  change(user, AVATAR + choice(name, AVATARS, "Avatar tidak dikenal"));

export async function savePhoto(user: CurrentUser, file: File) {
  const path = await saveUpload(file, "profil");
  try {
    return await change(user, path);
  } catch (error) {
    await removeUpload(path);
    throw error;
  }
}

export const clearPicture = (user: CurrentUser) => change(user, null);

/** Lokasi foto karyawan di perusahaan yang sama, atau null. */
export async function photoPath(user: CurrentUser, employeeId: number) {
  const [row] = await query<{ picture: string }>(
    `SELECT picture FROM employees
     WHERE id = ? AND company_id = ? AND picture NOT LIKE '${AVATAR}%'`,
    [employeeId, user.companyId],
  );
  return row?.picture ?? null;
}
