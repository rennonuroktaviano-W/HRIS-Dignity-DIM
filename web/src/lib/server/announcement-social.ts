import "server-only";
import type { AnnouncementComment } from "@/types/admin";
import { ApiError, text } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query } from "./db";
import { PICTURE } from "./pictures";
import { toLocal } from "./time";

const PAGE_SIZE = 30;
const MAX_PER_MINUTE = 10;

/** Pengumuman yang sudah terbit di perusahaan ini, beserta pengaturannya. */
async function findPublished(user: CurrentUser, id: number) {
  const [row] = await query<{ allow_likes: number; allow_comments: number }>(
    `SELECT allow_likes, allow_comments FROM announcements
     WHERE id = ? AND company_id = ? AND published_at <= ?`,
    [id, user.companyId, new Date()],
  );
  if (!row) {
    throw new ApiError(404, "not_found", "Pengumuman tidak ditemukan.");
  }
  return row;
}

async function requireComments(user: CurrentUser, id: number) {
  if (!(await findPublished(user, id)).allow_comments) {
    throw new ApiError(403, "comments_off", "Komentar dimatikan oleh HR.");
  }
}

export async function setLiked(user: CurrentUser, id: number, liked: boolean) {
  if (!(await findPublished(user, id)).allow_likes) {
    throw new ApiError(403, "likes_off", "Like dimatikan oleh HR.");
  }
  if (liked) {
    await execute(
      "INSERT IGNORE INTO announcement_likes (announcement_id, user_id, liked_at) VALUES (?, ?, ?)",
      [id, user.userId, new Date()],
    );
  } else {
    await execute(
      "DELETE FROM announcement_likes WHERE announcement_id = ? AND user_id = ?",
      [id, user.userId],
    );
  }
  const [{ total }] = await query<{ total: number }>(
    "SELECT COUNT(*) AS total FROM announcement_likes WHERE announcement_id = ?",
    [id],
  );
  return { likes: total, isLiked: liked };
}

/** Satu halaman komentar, dari yang terbaru. Haknya diperiksa pemanggil. */
export async function commentPage(
  user: CurrentUser,
  id: number,
  before: number | null = null,
) {
  const [[{ total }], rows] = await Promise.all([
    query<{ total: number }>(
      "SELECT COUNT(*) AS total FROM announcement_comments WHERE announcement_id = ?",
      [id],
    ),
    query<{
      id: number;
      user_id: number;
      name: string;
      picture: string | null;
      position: string | null;
      is_hr: number;
      body: string;
      created_at: Date;
    }>(
      `SELECT c.id, c.user_id, COALESCE(e.name, u.login_name) AS name, ${PICTURE},
              e.position, ad.login_name IS NOT NULL AS is_hr,
              c.body, c.created_at
       FROM announcement_comments c
       JOIN users u ON u.id = c.user_id
       LEFT JOIN employees e ON e.id = u.employee_id
       LEFT JOIN admins ad
         ON ad.company_id = u.company_id AND ad.login_name = u.login_name
       WHERE c.announcement_id = ? AND (? IS NULL OR c.id < ?)
       ORDER BY c.id DESC LIMIT ${PAGE_SIZE + 1}`,
      [id, before, before],
    ),
  ]);
  return {
    total,
    hasMore: rows.length > PAGE_SIZE,
    comments: rows.slice(0, PAGE_SIZE).map(
      (row): AnnouncementComment => ({
        id: row.id,
        name: row.name,
        picture: row.picture,
        position: row.position,
        isHr: Boolean(row.is_hr),
        isMine: row.user_id === user.userId,
        body: row.body,
        sentAt: toLocal(row.created_at, user.timezone),
      }),
    ),
  };
}

export async function listComments(
  user: CurrentUser,
  id: number,
  before: number | null,
) {
  await requireComments(user, id);
  return commentPage(user, id, before);
}

export async function addComment(
  user: CurrentUser,
  id: number,
  value: unknown,
) {
  const body = text(
    typeof value === "string" ? value.replace(/\r\n?/g, "\n") : value,
    "Tulis komentar dulu",
    500,
  );
  await requireComments(user, id);
  const now = new Date();
  const [recent] = await query<{ total: number }>(
    `SELECT COUNT(*) AS total FROM announcement_comments
     WHERE user_id = ? AND created_at > ?`,
    [user.userId, new Date(now.getTime() - 60_000)],
  );
  if (recent.total >= MAX_PER_MINUTE) {
    throw new ApiError(
      429,
      "too_many",
      "Komentarmu terlalu cepat. Tunggu sebentar, ya.",
    );
  }
  await execute(
    `INSERT INTO announcement_comments
       (announcement_id, user_id, body, created_at) VALUES (?, ?, ?, ?)`,
    [id, user.userId, body, now],
  );
  return commentPage(user, id);
}

/** Karyawan hanya bisa menghapus komentarnya sendiri. */
export async function deleteOwnComment(
  user: CurrentUser,
  id: number,
  commentId: number,
) {
  await requireComments(user, id);
  const { affectedRows } = await execute(
    `DELETE FROM announcement_comments
     WHERE id = ? AND announcement_id = ? AND user_id = ?`,
    [commentId, id, user.userId],
  );
  if (affectedRows === 0) {
    throw new ApiError(404, "not_found", "Komentar tidak ditemukan.");
  }
  return commentPage(user, id);
}
