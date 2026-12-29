import "server-only";
import type { CurrentUser } from "./auth";
import { execute, query, transaction } from "./db";
import { type Audience, audienceFilter, push } from "./push/devices";
import { toLocal } from "./time";

/** Fitur yang dibuka saat notifikasinya diketuk. Samakan dengan aplikasi. */
export const NOTIFICATION_TYPES = [
  "announcement",
  "attendance",
  "leave",
  "team_leave",
  "ticket",
  "medical",
  "payslip",
  "performance",
  "resign",
  "regulation",
  "facility",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

type Content = {
  type: NotificationType;
  title: string;
  body: string;
  targetId?: number;
};

const MAX_LISTED = 50;

export const decided = (decision: "approved" | "rejected") =>
  decision === "approved" ? "disetujui" : "ditolak";

/** Menyambung keterangan dengan catatan HR, kalau ada. */
export const withNote = (text: string, note: string | null) =>
  note ? `${text}. Catatan: ${note}` : text;

const save = (
  audience: Audience,
  { type, targetId, title, body }: Content,
  runner?: Parameters<typeof execute>[2],
) => {
  const [filter, value] = audienceFilter(audience);
  return execute(
    `INSERT INTO notifications
       (employee_id, type, target_id, title, body, created_at)
     SELECT e.id, ?, ?, ?, ?, ? FROM employees e WHERE e.is_active AND ${filter}`,
    [
      type,
      targetId ?? null,
      title.slice(0, 150),
      body.slice(0, 300),
      new Date(),
      value,
    ],
    runner,
  );
};

/** Pengiriman berjalan di belakang, supaya HR tidak ikut menunggu. */
const pushLater = (audience: Audience, { type, title, body }: Content) =>
  void push(audience, { type, title, body }).catch((error) =>
    console.error("Notifikasi tidak terkirim", error),
  );

/**
 * Memberi tahu karyawan. Dipanggil setelah pekerjaannya tersimpan, jadi
 * kegagalan di sini hanya dicatat dan tidak membatalkannya.
 */
export async function notify(audience: Audience, content: Content) {
  try {
    await save(audience, content);
    pushLater(audience, content);
  } catch (error) {
    console.error("Notifikasi tidak tersimpan", error);
  }
}

/**
 * Memberi tahu pengumuman yang waktu terbitnya sudah tiba. Dijalankan setiap
 * menit oleh `instrumentation.ts` dan sesudah HR menyimpan pengumuman.
 */
export async function notifyPublished() {
  const due = await query<{
    id: number;
    company_id: number;
    title: string;
    summary: string;
  }>(
    `SELECT id, company_id, title, summary FROM announcements
     WHERE notified_at IS NULL AND published_at <= ? ORDER BY published_at`,
    [new Date()],
  );
  for (const { id, company_id, title, summary } of due) {
    const audience = { companyId: company_id };
    const content: Content = {
      type: "announcement",
      targetId: id,
      title,
      body: summary,
    };
    const isMine = await transaction(async (db) => {
      // Hanya satu proses yang berhasil menandai, jadi tidak terkirim dua kali.
      const { affectedRows } = await execute(
        `UPDATE announcements SET notified_at = ?
         WHERE id = ? AND notified_at IS NULL`,
        [new Date(), id],
        db,
      );
      if (affectedRows > 0) await save(audience, content, db);
      return affectedRows > 0;
    });
    if (isMine) pushLater(audience, content);
  }
}

export async function listNotifications(user: CurrentUser) {
  const [rows, unread] = await Promise.all([
    query<{
      id: number;
      type: NotificationType;
      target_id: number | null;
      title: string;
      body: string;
      created_at: Date;
      read_at: Date | null;
    }>(
      `SELECT id, type, target_id, title, body, created_at, read_at
       FROM notifications WHERE employee_id = ?
       ORDER BY id DESC LIMIT ${MAX_LISTED}`,
      [user.employeeId],
    ),
    query<{ type: NotificationType; total: number }>(
      `SELECT type, COUNT(*) AS total FROM notifications
       WHERE employee_id = ? AND read_at IS NULL GROUP BY type`,
      [user.employeeId],
    ),
  ]);
  return {
    notifications: rows.map((row) => ({
      id: row.id,
      type: row.type,
      targetId: row.target_id,
      title: row.title,
      body: row.body,
      sentAt: toLocal(row.created_at, user.timezone),
      isRead: row.read_at !== null,
    })),
    unread: Object.fromEntries(unread.map(({ type, total }) => [type, total])),
  };
}

/** Menandai dibaca: semuanya, satu jenis, atau yang membahas satu hal. */
export async function readNotifications(
  user: CurrentUser,
  types: readonly NotificationType[] = NOTIFICATION_TYPES,
  targetId: number | null = null,
) {
  if (types.length === 0) return;
  await execute(
    `UPDATE notifications SET read_at = ?
     WHERE employee_id = ? AND read_at IS NULL
       AND type IN (${types.map(() => "?").join(", ")})
       AND (? IS NULL OR target_id = ?)`,
    [new Date(), user.employeeId, ...types, targetId, targetId],
  );
}
