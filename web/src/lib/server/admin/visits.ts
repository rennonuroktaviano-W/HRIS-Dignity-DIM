import "server-only";
import type { VisitStatus } from "@/types/services";
import type { CurrentUser } from "../auth";
import { query } from "../db";
import { PICTURE } from "../pictures";
import { localDate, toLocal } from "../time";
import { type ListInput, listRequests } from "./requests";

/** `late` berisi rencana yang tanggalnya lewat tapi belum dilaporkan. */
export type VisitFilter = VisitStatus | "late";

export async function listAllVisits(user: CurrentUser, input: ListInput) {
  const today = localDate(new Date(), user.timezone);
  const late = `r.status = 'planned' AND r.visit_on < '${today}'`;
  const result = await listRequests<
    VisitFilter,
    {
      id: number;
      name: string;
      position: string;
      date: string;
      client: string;
      status: VisitStatus;
    }
  >(user, input, {
    table: "visits",
    filters: {
      planned: `r.status = 'planned' AND r.visit_on >= '${today}'`,
      late,
      done: "r.status = 'done'",
      cancelled: "r.status = 'cancelled'",
    },
    columns: "r.visit_on AS date, r.client_name AS client, r.status",
    order: "r.visit_on DESC, r.id DESC",
    searchColumns: ["r.client_name"],
  });
  return {
    ...result,
    rows: result.rows.map((row) => ({
      ...row,
      isLate: row.status === "planned" && row.date < today,
    })),
  };
}

export async function findVisit(user: CurrentUser, id: number) {
  const [row] = await query<{
    employeeId: number;
    name: string;
    picture: string | null;
    date: string;
    client: string;
    address: string;
    purpose: string;
    status: VisitStatus;
    result: string | null;
    created_at: Date;
    reported_at: Date | null;
  }>(
    `SELECT v.employee_id AS employeeId, e.name, ${PICTURE}, v.visit_on AS date,
            v.client_name AS client, v.address, v.purpose, v.status, v.result,
            v.created_at, v.reported_at
     FROM visits v JOIN employees e ON e.id = v.employee_id
     WHERE v.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  if (!row) return null;
  const { created_at, reported_at, ...visit } = row;
  return {
    ...visit,
    isLate:
      visit.status === "planned" &&
      visit.date < localDate(new Date(), user.timezone),
    plannedAt: toLocal(created_at, user.timezone),
    reportedAt: reported_at && toLocal(reported_at, user.timezone),
  };
}
