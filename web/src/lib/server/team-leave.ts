import "server-only";
import type { LeaveType } from "@/types/admin";
import { parseId } from "./admin/id";
import { readDecision } from "./admin/review";
import { ApiError, invalid } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query } from "./db";
import { APPROVER_OF_LEAVE } from "./division-head";
import { notifyLeaveDecision } from "./leave-notices";
import { PICTURE } from "./pictures";
import { fileLink } from "./signed-link";
import { toLocal } from "./time";

/** Rekan yang bisa membuka aplikasi, jadi bisa memutuskan pengajuan. */
const APPROVERS = `FROM employees e
  JOIN users u ON u.employee_id = e.id AND u.is_active
  WHERE e.company_id = ? AND e.id <> ? AND e.is_active`;

export const listApprovers = (user: CurrentUser) =>
  query<{
    id: number;
    name: string;
    position: string;
    picture: string | null;
  }>(
    `SELECT e.id, e.name, e.position, ${PICTURE} ${APPROVERS} ORDER BY e.name`,
    [user.companyId, user.employeeId],
  );

export async function readApprover(user: CurrentUser, value: unknown) {
  const id = parseId(value);
  if (id === null) throw invalid("Pilih karyawan yang menyetujui");
  const [found] = await query(`SELECT e.id ${APPROVERS} AND e.id = ?`, [
    user.companyId,
    user.employeeId,
    id,
  ]);
  if (!found) throw invalid("Karyawan itu tidak bisa dipilih. Pilih lagi, ya.");
  return id;
}

/**
 * Pengajuan yang dikirim ke pengguna, sebagai head divisi atau rekan pilihan.
 * Null kalau ia bukan head dan belum pernah dipilih.
 */
export async function teamLeave(user: CurrentUser) {
  const [division] = await query<{ name: string }>(
    "SELECT name FROM divisions WHERE head_id = ? AND company_id = ?",
    [user.employeeId, user.companyId],
  );
  const rows = await query<{
    id: number;
    name: string;
    picture: string | null;
    position: string;
    type: LeaveType;
    start: string;
    end: string;
    days: number;
    reason: string;
    status: string;
    reviewNote: string | null;
    has_photo: number;
    created_at: Date;
  }>(
    `SELECT r.id, e.name, ${PICTURE}, e.position, r.type, r.start_on AS start,
            r.end_on AS end, r.days, r.reason, r.status,
            r.review_note AS reviewNote,
            r.attachment_path IS NOT NULL AS has_photo, r.created_at
     FROM leave_requests r
     JOIN employees e ON e.id = r.employee_id AND e.is_active
     ${APPROVER_OF_LEAVE}
     WHERE e.company_id = ? AND p.id = ?
     ORDER BY r.status = 'pending' DESC, r.created_at DESC, r.id DESC LIMIT 50`,
    [user.companyId, user.employeeId],
  );
  if (!division && rows.length === 0) return null;
  return {
    // Kosong kalau ia bukan head divisi.
    division: division?.name ?? "",
    requests: rows.map(({ has_photo, created_at, ...row }) => ({
      ...row,
      photo: has_photo ? fileLink(user, "leave", row.id) : null,
      submittedAt: toLocal(created_at, user.timezone),
    })),
  };
}

/** Keputusan untuk pengajuan yang dikirim ke pengguna. */
export async function reviewTeamLeave(
  user: CurrentUser,
  id: number,
  value: unknown,
  noteInput: unknown,
) {
  const { decision, note } = readDecision(value, noteInput);
  const { affectedRows } = await execute(
    `UPDATE leave_requests r
     JOIN employees e ON e.id = r.employee_id
     ${APPROVER_OF_LEAVE}
     SET r.status = ?, r.reviewed_by = ?, r.reviewed_at = ?, r.review_note = ?
     WHERE r.id = ? AND r.status = 'pending' AND p.id = ?`,
    [decision, user.userId, new Date(), note, id, user.employeeId],
  );
  if (affectedRows === 0) {
    throw new ApiError(
      409,
      "reviewed",
      "Pengajuan ini sudah diputuskan atau bukan untukmu.",
    );
  }
  await notifyLeaveDecision(id);
}

/** Foto lampiran dari pengajuan yang dikirim ke pengguna. */
export async function teamLeavePhoto(user: CurrentUser, id: number) {
  const [row] = await query<{ path: string | null }>(
    `SELECT r.attachment_path AS path FROM leave_requests r
     JOIN employees e ON e.id = r.employee_id
     ${APPROVER_OF_LEAVE}
     WHERE r.id = ? AND p.id = ?`,
    [id, user.employeeId],
  );
  return row?.path ?? null;
}
