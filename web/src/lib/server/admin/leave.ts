import "server-only";
import type { LeaveType, ReviewStatus } from "@/types/admin";
import { ApiError } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query } from "../db";
import { APPROVER_OF_LEAVE } from "../division-head";
import { leaveBalance, type LeaveApprover } from "../leave";
import { notifyLeaveDecision } from "../leave-notices";
import { PICTURE } from "../pictures";
import { toLocal } from "../time";
import { readDecision } from "./review";

const PAGE_SIZE = 20;

const LEAVE_STATUSES = ["pending", "approved", "rejected"] as const;

export type LeaveStatus = ReviewStatus | "cancelled";

export async function listLeave(
  user: CurrentUser,
  filter: { search: string; status: unknown; page: number },
) {
  const pattern = `%${filter.search.replace(/[\\%_]/g, "\\$&")}%`;
  const groups = await query<{ status: LeaveStatus; total: number }>(
    `SELECT r.status, COUNT(*) AS total FROM leave_requests r
     JOIN employees e ON e.id = r.employee_id
     WHERE e.company_id = ? AND e.name LIKE ? GROUP BY r.status`,
    [user.companyId, pattern],
  );
  const count = (status: LeaveStatus) =>
    groups.find((group) => group.status === status)?.total ?? 0;
  const status =
    LEAVE_STATUSES.find((value) => value === filter.status) ?? null;
  const all = groups.reduce((sum, group) => sum + group.total, 0);
  const total = status ? count(status) : all;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.trunc(filter.page) || 1), pages);
  const rows = await query<{
    id: number;
    name: string;
    picture: string | null;
    position: string;
    type: LeaveType;
    start: string;
    end: string;
    days: number;
    status: LeaveStatus;
    has_photo: number;
    sendTo: LeaveApprover;
    /** Head divisi atau head pengganti yang ditunggu keputusannya. */
    approver: string | null;
  }>(
    `SELECT r.id, e.name, ${PICTURE}, e.position, r.type, r.start_on AS start,
            r.end_on AS end, r.days, r.status,
            r.attachment_path IS NOT NULL AS has_photo,
            r.send_to AS sendTo,
            IF(r.status = 'pending', p.name, NULL) AS approver
     FROM leave_requests r JOIN employees e ON e.id = r.employee_id
     ${APPROVER_OF_LEAVE}
     WHERE e.company_id = ? AND e.name LIKE ? AND (? IS NULL OR r.status = ?)
     ORDER BY r.status = 'pending' DESC, r.created_at DESC, r.id DESC
     LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    [user.companyId, pattern, status, status],
  );
  return {
    status,
    all,
    page,
    pages,
    counts: {
      pending: count("pending"),
      approved: count("approved"),
      rejected: count("rejected"),
    },
    rows: rows.map(({ has_photo, ...row }) => ({
      ...row,
      hasPhoto: Boolean(has_photo),
    })),
  };
}

export async function findLeave(user: CurrentUser, id: number) {
  const [row] = await query<{
    id: number;
    employee_id: number;
    name: string;
    picture: string | null;
    number: string;
    position: string;
    type: LeaveType;
    start: string;
    end: string;
    days: number;
    reason: string;
    status: LeaveStatus;
    attachment_path: string | null;
    created_at: Date;
    reviewer: string | null;
    reviewed_at: Date | null;
    review_note: string | null;
    send_to: LeaveApprover;
    approver: string | null;
  }>(
    `SELECT r.id, r.employee_id, e.name, ${PICTURE}, e.employee_number AS number,
            e.position, r.type, r.start_on AS start, r.end_on AS end, r.days,
            r.reason, r.status, r.attachment_path, r.created_at,
            COALESCE(ue.name, u.login_name) AS reviewer, r.reviewed_at, r.review_note, r.send_to,
            p.name AS approver
     FROM leave_requests r
     JOIN employees e ON e.id = r.employee_id
     ${APPROVER_OF_LEAVE}
     LEFT JOIN users u ON u.id = r.reviewed_by
     LEFT JOIN employees ue ON ue.id = u.employee_id
     WHERE r.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  if (!row) return null;
  const [balance, colleagues] = await Promise.all([
    leaveBalance(row.employee_id, Number(row.start.slice(0, 4))),
    query<{ name: string }>(
      `SELECT DISTINCT e.name FROM leave_requests r
       JOIN employees e ON e.id = r.employee_id
       WHERE e.company_id = ? AND e.id <> ? AND r.status = 'approved'
         AND r.start_on <= ? AND r.end_on >= ? ORDER BY e.name LIMIT 20`,
      [user.companyId, row.employee_id, row.end, row.start],
    ),
  ]);
  return {
    id: row.id,
    employee: {
      id: row.employee_id,
      name: row.name,
      picture: row.picture,
      number: row.number,
      position: row.position,
    },
    type: row.type,
    start: row.start,
    end: row.end,
    days: row.days,
    reason: row.reason,
    status: row.status,
    hasPhoto: row.attachment_path !== null,
    submittedAt: toLocal(row.created_at, user.timezone),
    reviewer: row.reviewer,
    reviewedAt: row.reviewed_at && toLocal(row.reviewed_at, user.timezone),
    reviewNote: row.review_note,
    sendTo: row.send_to,
    approver: row.approver,
    leaveLeft: Math.max(0, balance.quota - balance.used),
    colleagues: colleagues.map((colleague) => colleague.name),
  };
}

export async function leavePhotoPath(user: CurrentUser, id: number) {
  const [row] = await query<{ path: string | null }>(
    `SELECT r.attachment_path AS path FROM leave_requests r
     JOIN employees e ON e.id = r.employee_id
     WHERE r.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  return row?.path ?? null;
}

export async function reviewLeave(
  user: CurrentUser,
  id: number,
  value: unknown,
  noteInput: unknown,
) {
  const { decision, note } = readDecision(value, noteInput);
  const { affectedRows } = await execute(
    `UPDATE leave_requests r JOIN employees e ON e.id = r.employee_id
     SET r.status = ?, r.reviewed_by = ?, r.reviewed_at = ?, r.review_note = ?
     WHERE r.id = ? AND e.company_id = ? AND r.status = 'pending'`,
    [decision, user.userId, new Date(), note, id, user.companyId],
  );
  if (affectedRows === 0) {
    throw new ApiError(409, "reviewed", "Pengajuan ini sudah diputuskan.");
  }
  await notifyLeaveDecision(id);
}
