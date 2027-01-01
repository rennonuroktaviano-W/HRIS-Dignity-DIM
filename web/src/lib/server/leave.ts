import "server-only";
import type { PoolConnection } from "mysql2/promise";
import { ApiError, invalid } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query, transaction } from "./db";
import { APPROVER_OF_LEAVE, leaveApprovers } from "./division-head";
import { listHolidays } from "./holidays";
import { notifyApprover } from "./leave-notices";
import { teamLeave } from "./team-leave";
import { addDays, isDate, localDate, toLocal, workdays } from "./time";
import { removeUpload, saveUpload } from "./uploads";

export const LEAVE_TYPES = ["annual", "permit", "sick"] as const;
/** HR hanya untuk karyawan yang divisinya belum punya head dan pengganti. */
export const LEAVE_APPROVERS = ["head", "deputy", "hr"] as const;

type LeaveTarget = (typeof LEAVE_APPROVERS)[number];
/** Pengajuan lama masih ada yang dikirim ke rekan pilihan. */
export type LeaveApprover = LeaveTarget | "employee";

/** Jatah yang berlaku kalau HR belum mengisi tahun itu. */
export const DEFAULT_QUOTA = 12;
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
  const [balances, holidays, requests, approvers, team] = await Promise.all([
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
      send_to: LeaveApprover;
      approver: string | null;
      reviewer: string | null;
      review_note: string | null;
      created_at: Date;
    }>(
      `SELECT r.id, r.type, r.start_on, r.end_on, r.days, r.reason, r.status,
              r.send_to, p.name AS approver, ue.name AS reviewer,
              r.review_note, r.created_at
       FROM leave_requests r
       JOIN employees e ON e.id = r.employee_id
       ${APPROVER_OF_LEAVE}
       LEFT JOIN users u ON u.id = r.reviewed_by
       LEFT JOIN employees ue ON ue.id = u.employee_id
       WHERE r.employee_id = ?
       ORDER BY r.created_at DESC, r.id DESC LIMIT 50`,
      [user.employeeId],
    ),
    leaveApprovers(user.employeeId),
    teamLeave(user),
  ]);
  return {
    balances,
    holidays: holidays.map((holiday) => holiday.date),
    // Kosong kalau belum dipilih HR, atau ia sendiri orangnya.
    head: approvers.head,
    deputy: approvers.deputy,
    ownRole: approvers.ownRole,
    // Kosong kalau tidak ada pengajuan yang perlu ia putuskan.
    team,
    requests: requests.map((request) => ({
      id: request.id,
      type: request.type,
      start: request.start_on,
      end: request.end_on,
      days: request.days,
      reason: request.reason,
      status: request.status,
      sendTo: request.send_to,
      approver: request.approver,
      reviewer: request.reviewer,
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
    sendTo: LeaveTarget;
  },
) {
  const { type, start, end, sendTo } = input;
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
  const { head, deputy } = await leaveApprovers(user.employeeId);
  if (sendTo === "hr" && (head || deputy)) {
    throw invalid(
      "Kirim ke head divisi atau head pengganti. Perbarui aplikasinya kalau pilihan itu belum ada.",
    );
  }
  if (sendTo === "head" && !head) {
    throw invalid("Divisimu belum punya head. Buka ulang halaman ini, ya.");
  }
  if (sendTo === "deputy" && !deputy) {
    throw invalid("Divisimu belum punya head pengganti. Buka ulang halaman ini, ya.");
  }

  const attachment = input.attachment
    ? await saveUpload(input.attachment, "lampiran")
    : null;
  let requestId: number;
  try {
    requestId = await transaction(async (db) => {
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
      const { insertId } = await execute(
        `INSERT INTO leave_requests
           (employee_id, type, start_on, end_on, days, reason,
            attachment_path, send_to, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          user.employeeId,
          type,
          start,
          end,
          days,
          input.reason,
          attachment,
          sendTo,
          now,
        ],
        db,
      );
      return insertId;
    });
  } catch (error) {
    if (attachment) await removeUpload(attachment);
    throw error;
  }
  if (sendTo !== "hr") await notifyApprover(requestId);
  return leaveOverview(user);
}
