import "server-only";
import type { LeaveType } from "@/types/admin";
import { readDecision } from "./admin/review";
import { ApiError } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query } from "./db";
import { notifyLeaveDecision } from "./leave-notices";
import { PICTURE } from "./pictures";
import { fileLink } from "./signed-link";
import { toLocal } from "./time";

/** Pengajuan anggota divisi, atau null kalau pengguna bukan head divisi. */
export async function teamLeave(user: CurrentUser) {
  const [division] = await query<{ name: string }>(
    "SELECT name FROM divisions WHERE head_id = ? AND company_id = ?",
    [user.employeeId, user.companyId],
  );
  if (!division) return null;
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
     WHERE e.company_id = ? AND e.division = ? AND e.id <> ?
       AND r.send_to = 'head'
     ORDER BY r.status = 'pending' DESC, r.created_at DESC, r.id DESC LIMIT 50`,
    [user.companyId, division.name, user.employeeId],
  );
  return {
    division: division.name,
    requests: rows.map(({ has_photo, created_at, ...row }) => ({
      ...row,
      photo: has_photo ? fileLink(user, "leave", row.id) : null,
      submittedAt: toLocal(created_at, user.timezone),
    })),
  };
}

/** Keputusan head divisi untuk pengajuan anggotanya. */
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
     JOIN divisions d ON d.company_id = e.company_id AND d.name = e.division
     SET r.status = ?, r.reviewed_by = ?, r.reviewed_at = ?, r.review_note = ?
     WHERE r.id = ? AND r.status = 'pending' AND r.send_to = 'head'
       AND d.head_id = ? AND e.id <> d.head_id`,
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

/** Foto lampiran dari pengajuan anggota divisi. */
export async function teamLeavePhoto(user: CurrentUser, id: number) {
  const [row] = await query<{ path: string | null }>(
    `SELECT r.attachment_path AS path FROM leave_requests r
     JOIN employees e ON e.id = r.employee_id
     JOIN divisions d ON d.company_id = e.company_id AND d.name = e.division
     WHERE r.id = ? AND r.send_to = 'head' AND d.head_id = ?`,
    [id, user.employeeId],
  );
  return row?.path ?? null;
}
