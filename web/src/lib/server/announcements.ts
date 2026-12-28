import "server-only";
import { ApiError } from "./api";
import { attachmentsOf, withLinks } from "./attachments";
import type { CurrentUser } from "./auth";
import { execute, query } from "./db";
import { readNotifications } from "./notifications";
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
    allow_likes: number;
    allow_comments: number;
    likes: number;
    is_liked: number;
    comments: number;
  }>(
    `SELECT a.id, a.sender, a.title, a.summary, a.body, a.published_at,
            r.user_id IS NOT NULL AS is_read, a.allow_likes, a.allow_comments,
            (SELECT COUNT(*) FROM announcement_likes l
             WHERE l.announcement_id = a.id) AS likes,
            EXISTS (SELECT 1 FROM announcement_likes l
             WHERE l.announcement_id = a.id AND l.user_id = ?) AS is_liked,
            (SELECT COUNT(*) FROM announcement_comments c
             WHERE c.announcement_id = a.id) AS comments
     FROM announcements a
     LEFT JOIN announcement_reads r
       ON r.announcement_id = a.id AND r.user_id = ?
     WHERE a.company_id = ? AND a.published_at <= ?
     ORDER BY a.published_at DESC, a.id DESC LIMIT 50`,
    [user.userId, user.userId, user.companyId, new Date()],
  );
  const filesOf = await attachmentsOf(
    "announcement_id",
    rows.map(({ id }) => id),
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
      allowLikes: Boolean(row.allow_likes),
      allowComments: Boolean(row.allow_comments),
      likes: row.likes,
      isLiked: Boolean(row.is_liked),
      comments: row.comments,
      files: withLinks(user, filesOf(row.id)),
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
  await readNotifications(user, ["announcement"], id);
}
