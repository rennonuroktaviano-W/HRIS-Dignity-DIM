import "server-only";
import { LEAVE } from "@/components/reviews/labels";
import type { LeaveType } from "@/types/admin";
import { longDate } from "@/utils/format";
import { query } from "./db";
import { HEAD_OF_EMPLOYEE } from "./division-head";
import { decided, notify, withNote } from "./notifications";

async function findRequest(id: number) {
  const [row] = await query<{
    employee_id: number;
    name: string;
    head_id: number | null;
    type: LeaveType;
    start_on: string;
    end_on: string;
    status: "approved" | "rejected";
    review_note: string | null;
  }>(
    `SELECT r.employee_id, e.name, h.id AS head_id, r.type, r.start_on,
            r.end_on, r.status, r.review_note
     FROM leave_requests r JOIN employees e ON e.id = r.employee_id
     ${HEAD_OF_EMPLOYEE} WHERE r.id = ?`,
    [id],
  );
  const dates =
    row.start_on === row.end_on
      ? longDate(row.start_on)
      : `${longDate(row.start_on)} sampai ${longDate(row.end_on)}`;
  return { ...row, dates };
}

/** Kabar untuk karyawan setelah HR atau head divisi memutuskan. */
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

/** Kabar untuk head divisi saat anggotanya mengajukan. */
export async function notifyHead(id: number) {
  const request = await findRequest(id);
  if (request.head_id === null) return;
  await notify(
    { employeeId: request.head_id },
    {
      type: "team_leave",
      targetId: id,
      title: `${request.name} mengajukan ${LEAVE[request.type].toLowerCase()}`,
      body: request.dates,
    },
  );
}
