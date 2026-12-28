import "server-only";
import type { PoolConnection } from "mysql2/promise";
import { ApiError, invalid } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query, transaction } from "./db";
import { listHolidays } from "./holidays";
import { addDays, isDate, localDate, toLocal, workdays } from "./time";
import { removeUpload, saveUpload } from "./uploads";

export const LEAVE_TYPES = ["annual", "permit", "sick"] as const;

/** Jatah yang berlaku kalau HR belum mengisi tahun itu. */
const DEFAULT_QUOTA = 12;
/** Izin dan sakit boleh diajukan setelah harinya lewat. */
const BACKDATE_DAYS = 14;
const MAX_CALENDAR_DAYS = 180;

export async function leaveBalance(
  employeeId: number,
  year: number,
  db?: PoolConnection,
) {
  const [quota] = await query<{ days: number }>(
    "SELECT days FROM leave_quotas WHERE employee_id = ? AND year = ?",
    [employeeId, year],
    db,
  );
  const [total] = await query<{ used: number; pending: number }>(
    `SELECT COALESCE(SUM(IF(status = 'approved', days, 0)), 0) AS used,
            COALESCE(SUM(IF(status = 'pending', days, 0)), 0) AS pending
     FROM leave_requests
     WHERE employee_id = ? AND type = 'annual' AND YEAR(start_on) = ?`,
    [employeeId, year],
    db,
  );
  return {
    year,
    quota: quota?.days ?? DEFAULT_QUOTA,
    used: Number(total.used),
    pending: Number(total.pending),
  };
}

export async function leaveOverview(user: CurrentUser) {
  const today = localDate(new Date(), user.timezone);
  const year = Number(today.slice(0, 4));
  const [balances, holidays, requests] = await Promise.all([
    Promise.all([
      leaveBalance(user.employeeId, year),
      leaveBalance(user.employeeId, year + 1),
    ]),
    listHolidays(user.companyId, `${year - 1}-12-01`, `${year + 1}-12-31`),
    query<{
      id: number;
      type: string;
      start_on: string;
      end_on: string;
      days: number;
      reason: string;
      status: string;
      review_note: string | null;
      created_at: Date;
    }>(
      `SELECT id, type, start_on, end_on, days, reason, status, review_note,
              created_at
       FROM leave_requests WHERE employee_id = ?
       ORDER BY created_at DESC, id DESC LIMIT 50`,
      [user.employeeId],
    ),
  ]);
  return {
    balances,
    holidays: holidays.map((holiday) => holiday.date),
    requests: requests.map((request) => ({
      id: request.id,
      type: request.type,
      start: request.start_on,
      end: request.end_on,
      days: request.days,
      reason: request.reason,
      status: request.status,
      reviewNote: request.review_note,
      submittedAt: toLocal(request.created_at, user.timezone),
    })),
  };
}

export async function submitLeave(
  user: CurrentUser,
  input: {
    type: (typeof LEAVE_TYPES)[number];
    start: unknown;
    end: unknown;
    reason: string;
    attachment: File | null;
  },
) {
  const { type, start, end } = input;
  if (!isDate(start) || !isDate(end) || end < start) {
    throw invalid("Pilih tanggal mulai dan selesai");
  }
  const now = new Date();
  const today = localDate(now, user.timezone);
  const isAnnual = type === "annual";
  if (start < (isAnnual ? today : addDays(today, -BACKDATE_DAYS))) {
    throw invalid("Tanggal mulai sudah lewat");
  }
  const lastDate = `${Number(today.slice(0, 4)) + 1}-12-31`;
  if (end > lastDate || end > addDays(start, MAX_CALENDAR_DAYS)) {
    throw invalid("Tanggal selesai terlalu jauh");
  }
  if (isAnnual && start.slice(0, 4) !== end.slice(0, 4)) {
    throw invalid("Pisahkan pengajuan cuti untuk tahun yang berbeda");
  }
  const holidays = await listHolidays(user.companyId, start, end);
  const days = workdays(
    start,
    end,
    new Set(holidays.map((holiday) => holiday.date)),
  ).length;
  if (days === 0) throw invalid("Tanggal yang dipilih bukan hari kerja");

  const attachment = input.attachment
    ? await saveUpload(input.attachment, "lampiran", ["pdf", "jpg", "png"])
    : null;
  try {
    await transaction(async (db) => {
      // Mengunci karyawan supaya dua pengajuan bersamaan tidak lolos kuota.
      await query(
        "SELECT id FROM employees WHERE id = ? FOR UPDATE",
        [user.employeeId],
        db,
      );
      const [overlap] = await query(
        `SELECT id FROM leave_requests
         WHERE employee_id = ? AND status IN ('pending', 'approved')
           AND start_on <= ? AND end_on >= ? LIMIT 1`,
        [user.employeeId, end, start],
        db,
      );
      if (overlap) {
        throw new ApiError(
          409,
          "overlap",
          "Sudah ada pengajuan di tanggal itu",
        );
      }
      if (isAnnual) {
        const left = await leaveBalance(
          user.employeeId,
          Number(start.slice(0, 4)),
          db,
        );
        const available = Math.max(0, left.quota - left.used - left.pending);
        if (days > available) {
          throw invalid(
            `Sisa cuti yang bisa dipakai ${available} hari`,
            "quota",
          );
        }
      }
      await execute(
        `INSERT INTO leave_requests
           (employee_id, type, start_on, end_on, days, reason,
            attachment_path, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          user.employeeId,
          type,
          start,
          end,
          days,
          input.reason,
          attachment,
          now,
        ],
        db,
      );
    });
  } catch (error) {
    if (attachment) await removeUpload(attachment);
    throw error;
  }
  return leaveOverview(user);
}
