import "server-only";
import {
  PLAN_CATEGORIES,
  type PlanCategory,
  type PlanStatus,
} from "@/types/services";
import { ApiError, choice, invalid, text } from "./api";
import {
  attach,
  attachmentsOf,
  detach,
  readFiles,
  removeFiles,
  withFiles,
  withLinks,
} from "./attachments";
import type { CurrentUser } from "./auth";
import { execute, query, transaction } from "./db";
import { addDays, isDate, localDate, toLocal } from "./time";

const DAYS_BACK = 60;
const DAYS_AHEAD = 365;
const MAX_PLANS = 300;

const notFound = () => new ApiError(404, "not_found", "Plan tidak ditemukan.");

/** Plan milik sendiri dari dua bulan terakhir, urut dari yang paling awal. */
export async function listPlans(user: CurrentUser) {
  const today = localDate(new Date(), user.timezone);
  const rows = await query<{
    id: number;
    date: string;
    time: string | null;
    category: PlanCategory;
    title: string;
    place: string | null;
    note: string | null;
    status: PlanStatus;
    result: string | null;
    finished_at: Date | null;
  }>(
    `SELECT id, plan_on AS date, LEFT(start_at, 5) AS time, category, title,
            place, note, status, result, finished_at
     FROM plans WHERE employee_id = ? AND plan_on >= ?
     ORDER BY plan_on, start_at IS NULL, start_at, id LIMIT ${MAX_PLANS}`,
    [user.employeeId, addDays(today, -DAYS_BACK)],
  );
  const filesOf = await attachmentsOf(
    "plan_id",
    rows.map(({ id }) => id),
  );
  return {
    plans: rows.map(({ finished_at, ...row }) => ({
      ...row,
      finishedAt: finished_at && toLocal(finished_at, user.timezone),
      files: withLinks(user, filesOf(row.id)),
    })),
  };
}

const optional = (value: unknown, max: number) =>
  typeof value === "string" && value.trim() ? text(value, "", max) : null;

function readPlan(user: CurrentUser, form: FormData) {
  const today = localDate(new Date(), user.timezone);
  const date = form.get("date");
  const time = form.get("time");
  if (!isDate(date)) throw invalid("Pilih tanggal");
  if (date < addDays(today, -DAYS_BACK) || date > addDays(today, DAYS_AHEAD)) {
    throw invalid("Tanggalnya terlalu jauh");
  }
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(String(time))) {
    throw invalid("Jam tidak dikenal");
  }
  return [
    date,
    time ? String(time) : null,
    choice(
      form.get("category"),
      Object.keys(PLAN_CATEGORIES) as PlanCategory[],
      "Pilih jenis plan",
    ),
    text(form.get("title"), "Isi nama plan", 150),
    optional(form.get("place"), 300),
    optional(form.get("note"), 2000),
  ];
}

export async function createPlan(user: CurrentUser, form: FormData) {
  const values = readPlan(user, form);
  await withFiles(readFiles(form), (files) =>
    transaction(async (db) => {
      const { insertId } = await execute(
        `INSERT INTO plans
           (employee_id, plan_on, start_at, category, title, place, note)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [user.employeeId, ...values],
        db,
      );
      await attach(db, "plan_id", insertId, user.employeeId, files);
    }),
  );
  return listPlans(user);
}

/** Isian `keep` berisi lampiran lama yang tetap dipakai. */
export async function updatePlan(
  user: CurrentUser,
  id: number,
  form: FormData,
) {
  const values = readPlan(user, form);
  const keep = form.getAll("keep").map(Number);
  const dropped = await withFiles(readFiles(form, keep.length), (files) =>
    transaction(async (db) => {
      const [plan] = await query(
        "SELECT id FROM plans WHERE id = ? AND employee_id = ? FOR UPDATE",
        [id, user.employeeId],
        db,
      );
      if (!plan) throw notFound();
      await execute(
        `UPDATE plans SET plan_on = ?, start_at = ?, category = ?, title = ?,
           place = ?, note = ? WHERE id = ?`,
        [...values, id],
        db,
      );
      const old = await detach(db, "plan_id", id, keep);
      await attach(db, "plan_id", id, user.employeeId, files);
      return old;
    }),
  );
  await removeFiles(dropped);
  return listPlans(user);
}

/** Menandai selesai, atau membukanya lagi. */
export async function setPlanStatus(
  user: CurrentUser,
  id: number,
  input: { status: PlanStatus; result: unknown },
) {
  const isDone = input.status === "done";
  const [plan] = await query(
    "SELECT id FROM plans WHERE id = ? AND employee_id = ?",
    [id, user.employeeId],
  );
  if (!plan) throw notFound();
  await execute(
    "UPDATE plans SET status = ?, result = ?, finished_at = ? WHERE id = ?",
    [
      input.status,
      isDone ? optional(input.result, 1000) : null,
      isDone ? new Date() : null,
      id,
    ],
  );
  return listPlans(user);
}

export async function deletePlan(user: CurrentUser, id: number) {
  const files = await transaction(async (db) => {
    const [plan] = await query(
      "SELECT id FROM plans WHERE id = ? AND employee_id = ? FOR UPDATE",
      [id, user.employeeId],
      db,
    );
    if (!plan) throw notFound();
    const old = await detach(db, "plan_id", id);
    await execute("DELETE FROM plans WHERE id = ?", [id], db);
    return old;
  });
  await removeFiles(files);
  return listPlans(user);
}
