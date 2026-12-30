import "server-only";
import type { ReviewStatus } from "@/types/admin";
import { longDate } from "@/utils/format";
import { ApiError } from "../api";
import { attachmentsOf } from "../attachments";
import type { CurrentUser } from "../auth";
import { execute, query } from "../db";
import { decided, notify, withNote } from "../notifications";
import { PICTURE } from "../pictures";
import { toLocal } from "../time";
import { type ListInput, listRequests } from "./requests";
import { readDecision } from "./review";

/** `left` berisi karyawan yang resign dan akunnya sudah ditutup. */
const FILTERS = {
  pending: "r.status = 'pending'",
  approved: "r.status = 'approved' AND e.is_active",
  left: "r.status = 'approved' AND NOT e.is_active",
  rejected: "r.status = 'rejected'",
} as const;

export type ResignFilter = keyof typeof FILTERS;

export async function listResign(user: CurrentUser, input: ListInput) {
  const result = await listRequests<
    ResignFilter,
    {
      id: number;
      name: string;
      position: string;
      lastDay: string;
      status: ReviewStatus | "cancelled";
      is_active: number;
      created_at: Date;
    }
  >(user, input, {
    table: "resignations",
    filters: FILTERS,
    columns: `r.last_day AS lastDay, r.status, e.is_active, r.created_at`,
    order: "r.status = 'pending' DESC, r.created_at DESC, r.id DESC",
  });
  return {
    ...result,
    rows: result.rows.map(({ is_active, created_at, ...row }) => ({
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
    picture: string | null;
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
    `SELECT r.id, r.employee_id, e.name, ${PICTURE}, e.employee_number AS number,
            e.position, e.division, e.joined_on AS joinedOn, e.is_active,
            r.last_day AS lastDay, r.reason, r.status, r.created_at,
            COALESCE(ue.name, u.login_name) AS reviewer, r.reviewed_at,
            r.review_note AS reviewNote
     FROM resignations r
     JOIN employees e ON e.id = r.employee_id
     LEFT JOIN users u ON u.id = r.reviewed_by
     LEFT JOIN employees ue ON ue.id = u.employee_id
     WHERE r.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  if (!row) return null;
  const filesOf = await attachmentsOf("resignation_id", [id]);
  return {
    id: row.id,
    employee: {
      id: row.employee_id,
      name: row.name,
      picture: row.picture,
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
    files: filesOf(id),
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
  const [request] = await query<{ employee_id: number; last_day: string }>(
    "SELECT employee_id, last_day FROM resignations WHERE id = ?",
    [id],
  );
  await notify(
    { employeeId: request.employee_id },
    {
      type: "resign",
      targetId: id,
      title: `Pengajuan resign ${decided(decision)}`,
      body: withNote(`Hari terakhir ${longDate(request.last_day)}`, note),
    },
  );
}
