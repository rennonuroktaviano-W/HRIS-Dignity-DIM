import "server-only";
import type { LeaveType } from "@/types/admin";
import { readDecision } from "./admin/review";
import { ApiError } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query } from "./db";
import { APPROVER_OF_LEAVE } from "./division-head";
import { notifyLeaveDecision } from "./leave-notices";
import { PICTURE } from "./pictures";
import { fileLink } from "./signed-link";
import { toLocal } from "./time";

/**
 * Pengajuan yang dikirim ke pengguna, sebagai head divisi atau head pengganti.
 * Null kalau ia bukan keduanya dan belum pernah diminta.
 */
export async function teamLeave(user: CurrentUser) {
  const led = await query<{ name: string; isHead: number }>(
    `SELECT name, head_id <=> ? AS isHead FROM divisions
     WHERE company_id = ? AND ? IN (head_id, deputy_head_id)`,
    [user.employeeId, user.companyId, user.employeeId],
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
  if (led.length === 0 && rows.length === 0) return null;
  return {
    // Kosong kalau ia bukan head divisi.
    division: led.find(({ isHead }) => isHead)?.name ?? "",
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
