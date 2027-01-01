import "server-only";
import { LEAVE } from "@/components/reviews/labels";
import type { LeaveType } from "@/types/admin";
import { longDate } from "@/utils/format";
import { query } from "./db";
import { APPROVER_OF_LEAVE } from "./division-head";
import { decided, notify, withNote } from "./notifications";

async function findRequest(id: number) {
  const [row] = await query<{
    employee_id: number;
    name: string;
    approver_id: number | null;
    type: LeaveType;
    start_on: string;
    end_on: string;
    status: "approved" | "rejected";
    review_note: string | null;
  }>(
    `SELECT r.employee_id, e.name, p.id AS approver_id, r.type, r.start_on,
            r.end_on, r.status, r.review_note
     FROM leave_requests r JOIN employees e ON e.id = r.employee_id
     ${APPROVER_OF_LEAVE} WHERE r.id = ?`,
    [id],
  );
  const dates =
    row.start_on === row.end_on
      ? longDate(row.start_on)
      : `${longDate(row.start_on)} sampai ${longDate(row.end_on)}`;
  return { ...row, dates };
}

/** Kabar untuk karyawan setelah pengajuannya diputuskan. */
export async function notifyLeaveDecision(id: number) {
  const request = await findRequest(id);
  await notify(
    { employeeId: request.employee_id },
    {
      type: "leave",
      targetId: id,
      title: `${LEAVE[request.type]} ${decided(request.status)}`,
      body: withNote(request.dates, request.review_note),
    },
  );
}

/** Kabar untuk head divisi atau head pengganti yang diminta memutuskan. */
export async function notifyApprover(id: number) {
  const request = await findRequest(id);
  if (request.approver_id === null) return;
  await notify(
    { employeeId: request.approver_id },
    {
      type: "team_leave",
      targetId: id,
      title: `${request.name} mengajukan ${LEAVE[request.type].toLowerCase()}`,
      body: request.dates,
    },
  );
}
