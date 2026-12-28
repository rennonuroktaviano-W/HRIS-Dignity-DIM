import "server-only";
import type { Announcement, AnnouncementStatus } from "@/types/admin";
import { commentPage } from "../announcement-social";
import { ApiError, choice, invalid, text } from "../api";
import {
  attach,
  attachmentsOf,
  detach,
  readFiles,
  removeFiles,
  withFiles,
} from "../attachments";
import type { CurrentUser } from "../auth";
import { execute, query, transaction } from "../db";
import { notifyPublished } from "../notifications";
import { addDays, fromLocal, isDate, localDate, toLocal } from "../time";

const PAGE_SIZE = 20;
const MAX_BODY = 5000;

type Row = {
  id: number;
  title: string;
  summary: string;
  body: string;
  sender: string;
  published_at: Date | null;
  allow_likes: number;
  allow_comments: number;
};

/** Angka di daftar pengumuman. */
type Stats = { reads: number; likes: number; comments: number; files: number };

const notFound = () =>
  new ApiError(404, "not_found", "Pengumuman tidak ditemukan.");

function toAnnouncement(user: CurrentUser, row: Row): Announcement {
  const {
    published_at: publishedAt,
    allow_likes: allowLikes,
    allow_comments: allowComments,
    ...rest
  } = row;
  const status: AnnouncementStatus = !publishedAt
    ? "draft"
    : publishedAt > new Date()
      ? "scheduled"
      : "published";
  return {
    ...rest,
    status,
    publishedAt: publishedAt && toLocal(publishedAt, user.timezone),
    allowLikes: Boolean(allowLikes),
    allowComments: Boolean(allowComments),
  };
}

export async function listAnnouncements(user: CurrentUser, pageInput: number) {
  const [[{ total }], [{ readers }]] = await Promise.all([
    query<{ total: number }>(
      "SELECT COUNT(*) AS total FROM announcements WHERE company_id = ?",
      [user.companyId],
    ),
    query<{ readers: number }>(
      `SELECT COUNT(*) AS readers FROM users u
       JOIN employees e ON e.id = u.employee_id AND e.is_active
       WHERE u.company_id = ? AND u.is_active`,
      [user.companyId],
    ),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.trunc(pageInput) || 1), pages);
  const rows = await query<Row & Stats>(
    `SELECT a.id, a.title, a.summary, a.body, a.sender, a.published_at,
            a.allow_likes, a.allow_comments,
            (SELECT COUNT(*) FROM announcement_likes l
             WHERE l.announcement_id = a.id) AS likes,
            (SELECT COUNT(*) FROM announcement_comments c
             WHERE c.announcement_id = a.id) AS comments,
            (SELECT COUNT(*) FROM attachments f
             WHERE f.announcement_id = a.id) AS files,
            (SELECT COUNT(*) FROM announcement_reads r
             JOIN users u ON u.id = r.user_id AND u.is_active
             JOIN employees e ON e.id = u.employee_id AND e.is_active
             WHERE r.announcement_id = a.id) AS \`reads\`
     FROM announcements a WHERE a.company_id = ?
     ORDER BY a.published_at IS NULL DESC, a.published_at DESC, a.id DESC
     LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    [user.companyId],
  );
  return {
    page,
    pages,
    readers,
    announcements: rows.map(({ reads, likes, comments, files, ...row }) => ({
      ...toAnnouncement(user, row),
      reads,
      likes,
      comments,
      files,
    })),
  };
}

/** Lampiran satu pengumuman. */
export async function announcementFiles(id: number) {
  return (await attachmentsOf("announcement_id", [id]))(id);
}

export async function findAnnouncement(user: CurrentUser, id: number) {
  const [row] = await query<Row>(
    `SELECT id, title, summary, body, sender, published_at, allow_likes,
            allow_comments
     FROM announcements
     WHERE id = ? AND company_id = ?`,
    [id, user.companyId],
  );
  return row ? toAnnouncement(user, row) : null;
}

const MAX_LIKERS = 60;

/** Like dan komentar satu pengumuman, juga saat fiturnya sedang dimatikan. */
export async function findInteractions(user: CurrentUser, id: number) {
  const [[{ likes }], likers, page] = await Promise.all([
    query<{ likes: number }>(
      "SELECT COUNT(*) AS likes FROM announcement_likes WHERE announcement_id = ?",
      [id],
    ),
    query<{ name: string }>(
      `SELECT COALESCE(e.name, u.login_name) AS name
       FROM announcement_likes l
       JOIN users u ON u.id = l.user_id
       LEFT JOIN employees e ON e.id = u.employee_id
       WHERE l.announcement_id = ?
       ORDER BY l.liked_at DESC, u.id LIMIT ${MAX_LIKERS}`,
      [id],
    ),
    commentPage(user, id),
  ]);
  return {
    likes,
    likers: likers.map(({ name }) => name),
    total: page.total,
    comments: page.comments,
  };
}

export async function deleteComment(
  user: CurrentUser,
  id: number,
  commentId: number,
) {
  const { affectedRows } = await execute(
    `DELETE c FROM announcement_comments c
     JOIN announcements a ON a.id = c.announcement_id
     WHERE c.id = ? AND a.id = ? AND a.company_id = ?`,
    [commentId, id, user.companyId],
  );
  if (affectedRows === 0) {
    throw new ApiError(404, "not_found", "Komentar tidak ditemukan.");
  }
}

/** Waktu terbit dari pilihan HR. Null berarti draf. */
function readPublishTime(
  user: CurrentUser,
  form: FormData,
  current: Announcement | null,
): Date | null {
  const when = choice(
    form.get("when"),
    ["now", "schedule", "draft"],
    "Pilih waktu terbit",
  );
  if (when === "draft") return null;
  // Pengumuman yang sudah terbit tidak naik lagi hanya karena diperbaiki.
  if (when === "now" && current?.status === "published") {
    return fromLocal(current.publishedAt!, user.timezone);
  }
  const now = new Date();
  now.setMilliseconds(0);
  if (when === "now") return now;

  const local = String(form.get("publishAt") ?? "").slice(0, 16);
  if (!isDate(local.slice(0, 10)) || !/T([01]\d|2[0-3]):[0-5]\d$/.test(local)) {
    throw invalid("Isi tanggal dan jam terbit");
  }
  const publishAt = fromLocal(`${local}:00`, user.timezone);
  if (publishAt <= now) throw invalid("Waktu terbit sudah lewat");
  if (local.slice(0, 10) > addDays(localDate(now, user.timezone), 366)) {
    throw invalid("Waktu terbit paling jauh satu tahun lagi");
  }
  return publishAt;
}

export async function saveAnnouncement(
  user: CurrentUser,
  id: number | null,
  form: FormData,
) {
  const current = id === null ? null : await findAnnouncement(user, id);
  if (id !== null && !current) throw notFound();
  const values = [
    text(form.get("title"), "Isi judul", 150),
    text(form.get("summary"), "Isi ringkasan", 300),
    text(
      String(form.get("body") ?? "").replace(/\r\n?/g, "\n"),
      "Isi pengumuman",
      MAX_BODY,
    ),
    text(form.get("sender"), "Isi pengirim", 100),
    readPublishTime(user, form, current),
    form.get("allowLikes") === "on",
    form.get("allowComments") === "on",
  ];
  // Isian `keep` berisi lampiran lama yang tetap dipakai.
  const keep = form.getAll("keep").map(Number);
  const dropped = await withFiles(readFiles(form, keep.length), (files) =>
    transaction(async (db) => {
      if (id === null) {
        const { insertId } = await execute(
          `INSERT INTO announcements
             (title, summary, body, sender, published_at, allow_likes,
              allow_comments, company_id, created_by)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [...values, user.companyId, user.userId],
          db,
        );
        await attach(db, "announcement_id", insertId, user.employeeId, files);
        return [];
      }
      await execute(
        `UPDATE announcements
         SET title = ?, summary = ?, body = ?, sender = ?, published_at = ?,
             allow_likes = ?, allow_comments = ?
         WHERE id = ? AND company_id = ?`,
        [...values, id, user.companyId],
        db,
      );
      const old = await detach(db, "announcement_id", id, keep);
      await attach(db, "announcement_id", id, user.employeeId, files);
      return old;
    }),
  );
  await removeFiles(dropped);
  await notifyPublished();
}

export async function deleteAnnouncement(user: CurrentUser, id: number) {
  const files = await transaction(async (db) => {
    const [found] = await query(
      "SELECT id FROM announcements WHERE id = ? AND company_id = ? FOR UPDATE",
      [id, user.companyId],
      db,
    );
    if (!found) throw notFound();
    const old = await detach(db, "announcement_id", id);
    await execute(
      "DELETE FROM notifications WHERE type = 'announcement' AND target_id = ?",
      [id],
      db,
    );
    await execute("DELETE FROM announcements WHERE id = ?", [id], db);
    return old;
  });
  await removeFiles(files);
}
