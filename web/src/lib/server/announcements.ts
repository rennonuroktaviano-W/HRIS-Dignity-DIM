import "server-only";
import { ApiError } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query } from "./db";
import { toLocal } from "./time";

export async function listAnnouncements(user: CurrentUser) {
  const rows = await query<{
    id: number;
    sender: string;
    title: string;
    summary: string;
    body: string;
    published_at: Date;
    is_read: number;
  }>(
    `SELECT a.id, a.sender, a.title, a.summary, a.body, a.published_at,
            r.user_id IS NOT NULL AS is_read
     FROM announcements a
     LEFT JOIN announcement_reads r
       ON r.announcement_id = a.id AND r.user_id = ?
     WHERE a.company_id = ? AND a.published_at <= ?
     ORDER BY a.published_at DESC, a.id DESC LIMIT 50`,
    [user.userId, user.companyId, new Date()],
  );
  return {
    announcements: rows.map((row) => ({
      id: row.id,
      sender: row.sender,
      title: row.title,
      summary: row.summary,
      body: row.body,
      publishedAt: toLocal(row.published_at, user.timezone),
      isRead: Boolean(row.is_read),
    })),
  };
}

export async function markRead(user: CurrentUser, id: number) {
  const now = new Date();
  const [found] = await query(
    `SELECT id FROM announcements
     WHERE id = ? AND company_id = ? AND published_at <= ?`,
    [id, user.companyId, now],
  );
  if (!found) {
    throw new ApiError(404, "not_found", "Pengumuman tidak ditemukan.");
  }
  await execute(
    "INSERT IGNORE INTO announcement_reads (announcement_id, user_id, read_at) VALUES (?, ?, ?)",
    [id, user.userId, now],
  );
}
