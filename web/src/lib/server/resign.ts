import "server-only";
import { ApiError, invalid } from "./api";
import { attach, attachmentsOf, withFiles, withLinks } from "./attachments";
import type { CurrentUser } from "./auth";
import { execute, query, transaction } from "./db";
import { addDays, isDate, localDate, toLocal } from "./time";

const MAX_DAYS_AHEAD = 365;

/** Riwayat pengajuan resign milik sendiri, dari yang terbaru. */
export async function resignOverview(user: CurrentUser) {
  const rows = await query<{
    id: number;
    last_day: string;
    reason: string;
    status: string;
    review_note: string | null;
    created_at: Date;
  }>(
    `SELECT id, last_day, reason, status, review_note, created_at
     FROM resignations WHERE employee_id = ?
     ORDER BY created_at DESC, id DESC LIMIT 20`,
    [user.employeeId],
  );
  const filesOf = await attachmentsOf(
    "resignation_id",
    rows.map(({ id }) => id),
  );
  return {
    requests: rows.map((row) => ({
      id: row.id,
      lastDay: row.last_day,
      reason: row.reason,
      status: row.status,
      reviewNote: row.review_note,
      submittedAt: toLocal(row.created_at, user.timezone),
      files: withLinks(user, filesOf(row.id)),
    })),
  };
}

export async function submitResign(
  user: CurrentUser,
  input: { lastDay: unknown; reason: string; files: File[] },
) {
  const { lastDay, reason } = input;
  const now = new Date();
  const today = localDate(now, user.timezone);
  if (!isDate(lastDay)) throw invalid("Pilih hari kerja terakhir");
  if (lastDay < today) throw invalid("Hari kerja terakhir sudah lewat");
  if (lastDay > addDays(today, MAX_DAYS_AHEAD)) {
    throw invalid("Hari kerja terakhir terlalu jauh");
  }
  await withFiles(input.files, (files) =>
    transaction(async (db) => {
      // Mengunci karyawan supaya dua pengajuan bersamaan tidak lolos.
      await query(
        "SELECT id FROM employees WHERE id = ? FOR UPDATE",
        [user.employeeId],
        db,
      );
      const [active] = await query(
        `SELECT id FROM resignations WHERE employee_id = ?
           AND (status = 'pending' OR (status = 'approved' AND last_day >= ?))
         LIMIT 1`,
        [user.employeeId, today],
        db,
      );
      if (active) {
        throw new ApiError(409, "exists", "Kamu sudah punya pengajuan resign");
      }
      const { insertId } = await execute(
        `INSERT INTO resignations (employee_id, last_day, reason, created_at)
         VALUES (?, ?, ?, ?)`,
        [user.employeeId, lastDay, reason, now],
        db,
      );
      await attach(db, "resignation_id", insertId, user.employeeId, files);
    }),
  );
  return resignOverview(user);
}

/** Hanya bisa selama HR belum memutuskan. */
export async function cancelResign(user: CurrentUser) {
  const { affectedRows } = await execute(
    `UPDATE resignations SET status = 'cancelled'
     WHERE employee_id = ? AND status = 'pending'`,
    [user.employeeId],
  );
  if (affectedRows === 0) {
    throw new ApiError(409, "reviewed", "Pengajuan ini sudah diputuskan HR");
  }
  return resignOverview(user);
}
