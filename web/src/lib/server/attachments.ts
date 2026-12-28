import "server-only";
import type { PoolConnection } from "mysql2/promise";
import type { Attachment } from "@/types/services";
import { invalid } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query } from "./db";
import { fileLink } from "./signed-link";
import { removeUpload, savePersonalFile } from "./uploads";

const MAX_FILES = 3;
/** Tiga file paling besar beserta isian formulirnya. */
export const MAX_FORM_MB = 26;

/** Kolom induk di tabel attachments. */
type Parent =
  | "ticket_message_id"
  | "resignation_id"
  | "plan_id"
  | "performance_report_id"
  | "announcement_id";

type StoredFile = { path: string; size: number; name: string | null };

type Row = { id: number; name: string | null; size: number; path: string };

const toAttachment = ({ path, ...row }: Row): Attachment => ({
  ...row,
  isPdf: path.endsWith(".pdf"),
});

/** File di isian `files`. Isian kosong dari browser dilewati. */
export function readFiles(form: FormData, kept = 0): File[] {
  const files = form
    .getAll("files")
    .filter((file) => file instanceof File)
    .filter((file) => file.size > 0 || file.name !== "");
  if (files.length + kept > MAX_FILES) {
    throw invalid(`Lampiran paling banyak ${MAX_FILES} file`);
  }
  return files;
}

/** Menyimpan file, lalu membuangnya lagi kalau `action` gagal. */
export async function withFiles<T>(
  files: File[],
  action: (stored: StoredFile[]) => Promise<T>,
): Promise<T> {
  const stored: StoredFile[] = [];
  try {
    for (const file of files) {
      const path = await savePersonalFile(file, "lampiran");
      stored.push({
        path,
        size: file.size,
        // Nama foto dari kamera tidak berarti apa-apa bagi pembacanya.
        name: path.endsWith(".pdf")
          ? file.name
              .replace(/\.pdf$/i, "")
              .trim()
              .slice(0, 150) || null
          : null,
      });
    }
    return await action(stored);
  } catch (error) {
    await removeFiles(stored);
    throw error;
  }
}

export async function removeFiles(files: { path: string }[]) {
  for (const { path } of files) {
    await removeUpload(path).catch((error) =>
      console.error("File belum terhapus", error),
    );
  }
}

export async function attach(
  db: PoolConnection,
  parent: Parent,
  parentId: number,
  employeeId: number,
  files: StoredFile[],
) {
  for (const { name, path, size } of files) {
    await execute(
      `INSERT INTO attachments (employee_id, ${parent}, name, file_path, file_size)
       VALUES (?, ?, ?, ?, ?)`,
      [employeeId, parentId, name, path, size],
      db,
    );
  }
}

/** Melepas lampiran selain `keep`. Hasilnya file yang boleh dihapus. */
export async function detach(
  db: PoolConnection,
  parent: Parent,
  parentId: number,
  keep: number[] = [],
) {
  const rows = await query<{ id: number; path: string }>(
    `SELECT id, file_path AS path FROM attachments WHERE ${parent} = ? FOR UPDATE`,
    [parentId],
    db,
  );
  const dropped = rows.filter(({ id }) => !keep.includes(id));
  for (const { id } of dropped) {
    await execute("DELETE FROM attachments WHERE id = ?", [id], db);
  }
  return dropped;
}

/** Lampiran per induk. Hak akses induknya diperiksa oleh pemanggil. */
export async function attachmentsOf(parent: Parent, parentIds: number[]) {
  const rows =
    parentIds.length === 0
      ? []
      : await query<Row & { parentId: number }>(
          `SELECT id, ${parent} AS parentId, name, file_size AS size,
                  file_path AS path
           FROM attachments
           WHERE ${parent} IN (${parentIds.map(() => "?").join(", ")})
           ORDER BY id`,
          parentIds,
        );
  return (parentId: number): Attachment[] =>
    rows
      .filter((row) => row.parentId === parentId)
      .map(({ id, name, size, path }) =>
        toAttachment({ id, name, size, path }),
      );
}

/** Lampiran dengan tautan yang bisa dibuka aplikasi karyawan. */
export const withLinks = (user: CurrentUser, files: Attachment[]) =>
  files.map((file) => ({
    ...file,
    file: fileLink(user, "attachments", file.id),
  }));

/**
 * Lampiran milik sendiri atau dari pengumuman yang sudah terbit. HR bisa
 * membuka semua lampiran di perusahaannya.
 */
export async function findAttachment(
  user: CurrentUser,
  id: number,
  asHr: boolean,
) {
  const [row] = await query<{ path: string; name: string | null }>(
    `SELECT a.file_path AS path, a.name
     FROM attachments a
     JOIN employees e ON e.id = a.employee_id
     LEFT JOIN announcements n ON n.id = a.announcement_id
     WHERE a.id = ? AND e.company_id = ?
       AND (? OR IF(n.id IS NULL, e.id = ?, n.published_at <= ?))`,
    [id, user.companyId, asHr, user.employeeId, new Date()],
  );
  return row ?? null;
}
