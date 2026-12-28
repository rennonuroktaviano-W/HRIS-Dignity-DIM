import "server-only";
import type { ReviewStatus } from "@/types/admin";
import { ApiError } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query } from "../db";
import { toLocal } from "../time";
import { readDecision } from "./review";

const PAGE_SIZE = 20;

/** `left` berisi karyawan yang resign dan akunnya sudah ditutup. */
const FILTERS = {
  pending: "r.status = 'pending'",
  approved: "r.status = 'approved' AND e.is_active",
  left: "r.status = 'approved' AND NOT e.is_active",
  rejected: "r.status = 'rejected'",
} as const;

export type ResignFilter = keyof typeof FILTERS;

export async function listResign(
  user: CurrentUser,
  input: { search: string; filter: unknown; page: number },
) {
  const pattern = `%${input.search.replace(/[\\%_]/g, "\\$&")}%`;
  const [totals] = await query<Record<ResignFilter | "all", number>>(
    `SELECT COUNT(*) AS \`all\`, ${Object.entries(FILTERS)
      .map(([name, rule]) => `COUNT(IF(${rule}, 1, NULL)) AS \`${name}\``)
      .join(", ")}
     FROM resignations r JOIN employees e ON e.id = r.employee_id
     WHERE e.company_id = ? AND e.name LIKE ?`,
    [user.companyId, pattern],
  );
  const filter =
    (Object.keys(FILTERS) as ResignFilter[]).find(
      (name) => name === input.filter,
    ) ?? null;
  const pages = Math.max(1, Math.ceil(totals[filter ?? "all"] / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.trunc(input.page) || 1), pages);
  const rows = await query<{
    id: number;
    name: string;
    position: string;
    lastDay: string;
    status: ReviewStatus | "cancelled";
    is_active: number;
    created_at: Date;
  }>(
    `SELECT r.id, e.name, e.position, r.last_day AS lastDay, r.status,
            e.is_active, r.created_at
     FROM resignations r JOIN employees e ON e.id = r.employee_id
     WHERE e.company_id = ? AND e.name LIKE ?
       ${filter ? `AND ${FILTERS[filter]}` : ""}
     ORDER BY r.status = 'pending' DESC, r.created_at DESC, r.id DESC
     LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    [user.companyId, pattern],
  );
  return {
    filter,
    totals,
    page,
    pages,
    rows: rows.map(({ is_active, created_at, ...row }) => ({
      ...row,
      hasLeft: row.status === "approved" && !is_active,
      submittedAt: toLocal(created_at, user.timezone),
    })),
  };
}

export async function findResign(user: CurrentUser, id: number) {
  const [row] = await query<{
    id: number;
    employee_id: number;
    name: string;
    number: string;
    position: string;
    division: string;
    joinedOn: string | null;
    is_active: number;
    lastDay: string;
    reason: string;
    status: ReviewStatus | "cancelled";
    created_at: Date;
    reviewer: string | null;
    reviewed_at: Date | null;
    reviewNote: string | null;
  }>(
    `SELECT r.id, r.employee_id, e.name, e.employee_number AS number,
            e.position, e.division, e.joined_on AS joinedOn, e.is_active,
            r.last_day AS lastDay, r.reason, r.status, r.created_at,
            u.login_name AS reviewer, r.reviewed_at,
            r.review_note AS reviewNote
     FROM resignations r
     JOIN employees e ON e.id = r.employee_id
     LEFT JOIN users u ON u.id = r.reviewed_by
     WHERE r.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  if (!row) return null;
  return {
    id: row.id,
    employee: {
      id: row.employee_id,
      name: row.name,
      number: row.number,
      position: row.position,
      division: row.division,
      joinedOn: row.joinedOn,
      isActive: Boolean(row.is_active),
    },
    lastDay: row.lastDay,
    reason: row.reason,
    status: row.status,
    submittedAt: toLocal(row.created_at, user.timezone),
    reviewer: row.reviewer,
    reviewedAt: row.reviewed_at && toLocal(row.reviewed_at, user.timezone),
    reviewNote: row.reviewNote,
  };
}

/** Akunnya tetap aktif sampai HR menutupnya, karena masih ada sisa hari kerja. */
export async function reviewResign(
  user: CurrentUser,
  id: number,
  value: unknown,
  noteInput: unknown,
) {
  const { decision, note } = readDecision(value, noteInput);
  const { affectedRows } = await execute(
    `UPDATE resignations r JOIN employees e ON e.id = r.employee_id
     SET r.status = ?, r.reviewed_by = ?, r.reviewed_at = ?, r.review_note = ?
     WHERE r.id = ? AND e.company_id = ? AND r.status = 'pending'`,
    [decision, user.userId, new Date(), note, id, user.companyId],
  );
  if (affectedRows === 0) {
    throw new ApiError(
      409,
      "reviewed",
      "Pengajuan ini sudah diputuskan atau dibatalkan.",
    );
  }
}
