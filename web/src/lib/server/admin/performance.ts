import "server-only";
import type { PerformanceTarget } from "@/types/services";
import { longMonth } from "@/utils/format";
import { ApiError, invalid, number, text } from "../api";
import type { CurrentUser } from "../auth";
import { execute, isDuplicate, query, transaction } from "../db";
import { paginate, searchPattern } from "../list";
import { decided, notify, withNote } from "../notifications";
import { MAX_VALUE, performanceScore, reportsOf } from "../performance";
import { addPeriods, readPeriod } from "../periods";
import { PICTURE } from "../pictures";
import { readDecision } from "./review";

const MAX_TARGETS = 20;

/** Karyawan aktif dengan nilai pencapaiannya di satu bulan. */
export async function listPerformance(
  user: CurrentUser,
  input: { period: string; search: string; page: number },
) {
  const pattern = searchPattern(input.search);
  const values = [user.companyId, pattern];
  const [{ total }] = await query<{ total: number }>(
    `SELECT COUNT(*) AS total FROM employees
     WHERE company_id = ? AND is_active AND name LIKE ?`,
    values,
  );
  const { page, pages, limit } = paginate(total, input.page);
  const rows = await query<{
    id: number;
    name: string;
    picture: string | null;
    position: string;
    targets: number;
    score: number | null;
  }>(
    `SELECT e.id, e.name, ${PICTURE}, e.position, COUNT(t.id) AS targets,
            ROUND(AVG(LEAST(1, t.actual / t.target)) * 100) AS score
     FROM employees e
     LEFT JOIN performance_targets t ON t.employee_id = e.id AND t.period = ?
     WHERE e.company_id = ? AND e.is_active AND e.name LIKE ?
     GROUP BY e.id, e.name, e.picture, e.position
     ORDER BY e.name, e.id ${limit}`,
    [input.period, ...values],
  );
  return { total, page, pages, rows };
}

export async function employeeTargets(
  user: CurrentUser,
  employeeId: number,
  period: string,
) {
  const targets = await query<PerformanceTarget>(
    `SELECT t.id, t.name, t.unit, t.target, t.actual
     FROM performance_targets t JOIN employees e ON e.id = t.employee_id
     WHERE t.employee_id = ? AND t.period = ? AND e.company_id = ?
     ORDER BY t.id`,
    [employeeId, period, user.companyId],
  );
  return {
    targets,
    score: performanceScore(targets),
    reports: await reportsOf(user, employeeId, period),
  };
}

/** Hasil kerja yang belum diperiksa, dari yang paling lama menunggu. */
export const pendingReports = (user: CurrentUser) =>
  query<{
    id: number;
    employeeId: number;
    name: string;
    picture: string | null;
    period: string;
    title: string;
    unit: string | null;
    amount: number | null;
  }>(
    `SELECT r.id, r.employee_id AS employeeId, e.name, ${PICTURE}, r.period,
            r.title, r.unit, r.amount
     FROM performance_reports r JOIN employees e ON e.id = r.employee_id
     WHERE r.status = 'pending' AND e.company_id = ?
     ORDER BY r.created_at, r.id LIMIT 30`,
    [user.companyId],
  );

/** Jumlah yang disetujui langsung ditambahkan ke pencapaian targetnya. */
export async function reviewReport(
  user: CurrentUser,
  id: number,
  value: unknown,
  noteInput: unknown,
) {
  const { decision, note } = readDecision(value, noteInput);
  const report = await transaction(async (db) => {
    const { affectedRows } = await execute(
      `UPDATE performance_reports r JOIN employees e ON e.id = r.employee_id
       SET r.status = ?, r.reviewed_by = ?, r.reviewed_at = ?, r.review_note = ?
       WHERE r.id = ? AND e.company_id = ? AND r.status = 'pending'`,
      [decision, user.userId, new Date(), note, id, user.companyId],
      db,
    );
    if (affectedRows === 0) {
      throw new ApiError(
        409,
        "reviewed",
        "Hasil kerja ini sudah diperiksa atau ditarik.",
      );
    }
    if (decision === "approved") {
      await execute(
        `UPDATE performance_targets t
         JOIN performance_reports r ON r.target_id = t.id
         SET t.actual = t.actual + r.amount WHERE r.id = ?`,
        [id],
        db,
      );
    }
    const [row] = await query<{ employee_id: number; name: string }>(
      `SELECT r.employee_id, t.name FROM performance_reports r
       JOIN performance_targets t ON t.id = r.target_id WHERE r.id = ?`,
      [id],
      db,
    );
    return row;
  });
  await notify(
    { employeeId: report.employee_id },
    {
      type: "performance",
      targetId: id,
      title: `Hasil kerja ${decided(decision)}`,
      body: withNote(report.name, note),
    },
  );
}

const readValue = (value: unknown, message: string, min: number) => {
  const result = number(value, message, min, MAX_VALUE);
  if (!Number.isInteger(result)) throw invalid("Isi angka tanpa koma");
  return result;
};

export async function addTarget(
  user: CurrentUser,
  employeeId: number,
  periodInput: unknown,
  form: FormData,
) {
  const period = readPeriod(user, periodInput);
  const name = text(form.get("name"), "Isi nama target", 100);
  const unit = text(form.get("unit"), "Isi satuan", 30);
  const target = readValue(form.get("target"), "Isi target minimal 1", 1);
  const [employee] = await query<{ targets: number }>(
    `SELECT (SELECT COUNT(*) FROM performance_targets t
             WHERE t.employee_id = e.id AND t.period = ?) AS targets
     FROM employees e WHERE e.id = ? AND e.company_id = ?`,
    [period, employeeId, user.companyId],
  );
  if (!employee) {
    throw new ApiError(404, "not_found", "Karyawan tidak ditemukan.");
  }
  if (employee.targets >= MAX_TARGETS) {
    throw invalid(`Paling banyak ${MAX_TARGETS} target per bulan`);
  }
  try {
    await execute(
      `INSERT INTO performance_targets (employee_id, period, name, unit, target)
       VALUES (?, ?, ?, ?, ?)`,
      [employeeId, period, name, unit, target],
    );
  } catch (error) {
    throw isDuplicate(error)
      ? invalid("Target dengan nama itu sudah ada")
      : error;
  }
  await notify(
    { employeeId },
    {
      type: "performance",
      title: `Target baru ${longMonth(period)}`,
      body: `${name}, ${target} ${unit}`,
    },
  );
}

const notFound = () =>
  new ApiError(404, "not_found", "Target tidak ditemukan.");

export async function saveTarget(
  user: CurrentUser,
  id: number,
  input: { target: unknown; actual: unknown },
) {
  const { affectedRows } = await execute(
    `UPDATE performance_targets t JOIN employees e ON e.id = t.employee_id
     SET t.target = ?, t.actual = ? WHERE t.id = ? AND e.company_id = ?`,
    [
      readValue(input.target, "Isi target minimal 1", 1),
      readValue(input.actual, "Isi pencapaian minimal 0", 0),
      id,
      user.companyId,
    ],
  );
  if (affectedRows === 0) throw notFound();
}

export async function deleteTarget(user: CurrentUser, id: number) {
  const { affectedRows } = await execute(
    `DELETE t FROM performance_targets t
     JOIN employees e ON e.id = t.employee_id
     WHERE t.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  if (affectedRows === 0) throw notFound();
}

/** Memakai target bulan sebelumnya. Target yang sudah ada tidak diubah. */
export async function copyTargets(user: CurrentUser, periodInput: unknown) {
  const period = readPeriod(user, periodInput);
  const { affectedRows } = await execute(
    `INSERT IGNORE INTO performance_targets
       (employee_id, period, name, unit, target)
     SELECT t.employee_id, ?, t.name, t.unit, t.target
     FROM performance_targets t JOIN employees e ON e.id = t.employee_id
     WHERE t.period = ? AND e.company_id = ? AND e.is_active
     ORDER BY t.id`,
    [period, addPeriods(period, -1), user.companyId],
  );
  return { copied: affectedRows };
}
