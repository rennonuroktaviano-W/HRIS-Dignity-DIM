import "server-only";
import type { Announcement, AnnouncementStatus } from "@/types/admin";
import { ApiError, choice, invalid, text } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query } from "../db";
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
};

const notFound = () =>
  new ApiError(404, "not_found", "Pengumuman tidak ditemukan.");

function toAnnouncement(user: CurrentUser, row: Row): Announcement {
  const { published_at: publishedAt, ...rest } = row;
  const status: AnnouncementStatus = !publishedAt
    ? "draft"
    : publishedAt > new Date()
      ? "scheduled"
      : "published";
  return {
    ...rest,
    status,
    publishedAt: publishedAt && toLocal(publishedAt, user.timezone),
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
  const rows = await query<Row & { reads: number }>(
    `SELECT a.id, a.title, a.summary, a.body, a.sender, a.published_at,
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
    announcements: rows.map(({ reads, ...row }) => ({
      ...toAnnouncement(user, row),
      reads,
    })),
  };
}

export async function findAnnouncement(user: CurrentUser, id: number) {
  const [row] = await query<Row>(
    `SELECT id, title, summary, body, sender, published_at FROM announcements
     WHERE id = ? AND company_id = ?`,
    [id, user.companyId],
  );
  return row ? toAnnouncement(user, row) : null;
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
  ];
  if (id === null) {
    await execute(
      `INSERT INTO announcements
         (title, summary, body, sender, published_at, company_id, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [...values, user.companyId, user.userId],
    );
  } else {
    await execute(
      `UPDATE announcements
       SET title = ?, summary = ?, body = ?, sender = ?, published_at = ?
       WHERE id = ? AND company_id = ?`,
      [...values, id, user.companyId],
    );
  }
}

export async function deleteAnnouncement(user: CurrentUser, id: number) {
  const { affectedRows } = await execute(
    "DELETE FROM announcements WHERE id = ? AND company_id = ?",
    [id, user.companyId],
  );
  if (affectedRows === 0) throw notFound();
}
