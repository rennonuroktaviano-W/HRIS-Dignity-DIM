import "server-only";
import type { PlanCategory, PlanStatus } from "@/types/services";
import { attachmentsOf } from "../attachments";
import type { CurrentUser } from "../auth";
import { query } from "../db";
import { PICTURE } from "../pictures";
import { localDate, toLocal } from "../time";
import { type ListInput, listRequests } from "./requests";

type Stop = {
  id: number;
  date: string;
  time: string | null;
  category: PlanCategory;
  title: string;
  place: string | null;
  status: PlanStatus;
};

/** Plan karyawan. HR hanya bisa membacanya. */
export async function listAllPlans(user: CurrentUser, input: ListInput) {
  const today = localDate(new Date(), user.timezone);
  return listRequests<
    "today" | "next" | "done",
    Omit<Stop, "place"> & { name: string; position: string }
  >(user, input, {
    table: "plans",
    filters: {
      today: `r.plan_on = '${today}'`,
      next: `r.plan_on > '${today}'`,
      done: "r.status = 'done'",
    },
    columns:
      "r.plan_on AS date, LEFT(r.start_at, 5) AS time, r.category, r.title, r.status",
    order: "r.plan_on DESC, r.start_at IS NULL, r.start_at, r.id",
    searchColumns: ["r.title", "r.place"],
  });
}

/** Semua plan karyawan itu di hari yang sama, supaya rutenya terlihat utuh. */
export async function findPlanDay(user: CurrentUser, id: number) {
  const [owner] = await query<{
    employeeId: number;
    name: string;
    picture: string | null;
    position: string;
    date: string;
  }>(
    `SELECT p.employee_id AS employeeId, e.name, ${PICTURE}, e.position,
            p.plan_on AS date
     FROM plans p JOIN employees e ON e.id = p.employee_id
     WHERE p.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  if (!owner) return null;
  const rows = await query<
    Stop & { note: string | null; result: string | null; finished_at: Date | null }
  >(
    `SELECT id, plan_on AS date, LEFT(start_at, 5) AS time, category, title,
            place, note, status, result, finished_at
     FROM plans WHERE employee_id = ? AND plan_on = ?
     ORDER BY start_at IS NULL, start_at, id`,
    [owner.employeeId, owner.date],
  );
  const filesOf = await attachmentsOf(
    "plan_id",
    rows.map((row) => row.id),
  );
  return {
    ...owner,
    stops: rows.map(({ finished_at, ...row }) => ({
      ...row,
      finishedAt: finished_at && toLocal(finished_at, user.timezone),
      files: filesOf(row.id),
    })),
  };
}
