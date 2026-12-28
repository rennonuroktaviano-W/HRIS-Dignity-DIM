import "server-only";
import type { PerformanceReport, PerformanceTarget } from "@/types/services";
import { ApiError, invalid, number, text } from "./api";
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
import { addPeriods } from "./periods";
import { localDate, toLocal } from "./time";

export const MAX_VALUE = 1_000_000_000_000;

/** Rata-rata pencapaian dalam persen. Tiap target dihitung paling tinggi 100. */
export function performanceScore(targets: PerformanceTarget[]): number {
  if (targets.length === 0) return 0;
  const total = targets.reduce(
    (sum, item) => sum + Math.min(1, item.actual / item.target),
    0,
  );
  return Math.round((total / targets.length) * 100);
}

/** Target per bulan dan hasil kerja yang dikirim, dari yang terbaru. */
export async function performanceOverview(user: CurrentUser) {
  const [rows, reports] = await Promise.all([
    query<PerformanceTarget & { period: string }>(
      `SELECT id, period, name, unit, target, actual FROM performance_targets
       WHERE employee_id = ? ORDER BY period DESC, id LIMIT 300`,
      [user.employeeId],
    ),
    reportsOf(user, user.employeeId),
  ]);
  const months = Map.groupBy(rows, (row) => row.period);
  return {
    months: [...months].slice(0, 12).map(([period, targets]) => ({
      period,
      score: performanceScore(targets),
      targets: targets.map(({ id, name, unit, target, actual }) => ({
        id,
        name,
        unit,
        target,
        actual,
      })),
    })),
    reports: reports.map((report) => ({
      ...report,
      files: withLinks(user, report.files),
    })),
  };
}

/** Hasil kerja satu karyawan. Hak aksesnya diperiksa oleh pemanggil. */
export async function reportsOf(
  user: CurrentUser,
  employeeId: number,
  period: string | null = null,
): Promise<PerformanceReport[]> {
  const rows = await query<
    Omit<PerformanceReport, "submittedAt" | "files"> & { created_at: Date }
  >(
    `SELECT id, period, title, unit, amount, note, status,
            review_note AS reviewNote, created_at
     FROM performance_reports
     WHERE employee_id = ? AND (? IS NULL OR period = ?)
     ORDER BY created_at DESC, id DESC LIMIT 50`,
    [employeeId, period, period],
  );
  const filesOf = await attachmentsOf(
    "performance_report_id",
    rows.map(({ id }) => id),
  );
  return rows.map(({ created_at, ...row }) => ({
    ...row,
    submittedAt: toLocal(created_at, user.timezone),
    files: filesOf(row.id),
  }));
}

/** Mengirim hasil kerja untuk satu target, atau untuk pekerjaan lain. */
export async function sendReport(user: CurrentUser, form: FormData) {
  const note = text(form.get("note"), "Ceritakan hasil kerjamu", 1000);
  const report = form.get("targetId")
    ? await reportForTarget(user, form)
    : {
        targetId: null,
        period: localDate(new Date(), user.timezone).slice(0, 7),
        title: text(form.get("title"), "Isi nama pekerjaan", 100),
        unit: null,
        amount: null,
      };
  await withFiles(readFiles(form), (files) =>
    transaction(async (db) => {
      const { insertId } = await execute(
        `INSERT INTO performance_reports
           (employee_id, target_id, period, title, unit, amount, note, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          user.employeeId,
          report.targetId,
          report.period,
          report.title,
          report.unit,
          report.amount,
          note,
          new Date(),
        ],
        db,
      );
      await attach(
        db,
        "performance_report_id",
        insertId,
        user.employeeId,
        files,
      );
    }),
  );
  return performanceOverview(user);
}

async function reportForTarget(user: CurrentUser, form: FormData) {
  const [target] = await query<{
    id: number;
    period: string;
    name: string;
    unit: string;
  }>(
    `SELECT id, period, name, unit FROM performance_targets
     WHERE id = ? AND employee_id = ?`,
    [Number(form.get("targetId")) || 0, user.employeeId],
  );
  if (!target) {
    throw new ApiError(404, "not_found", "Target tidak ditemukan.");
  }
  const current = localDate(new Date(), user.timezone).slice(0, 7);
  if (target.period > current || target.period < addPeriods(current, -1)) {
    throw invalid("Hanya target bulan ini dan bulan lalu yang bisa dilaporkan");
  }
  const amount = number(
    form.get("amount"),
    "Isi jumlah minimal 1",
    1,
    MAX_VALUE,
  );
  if (!Number.isInteger(amount)) throw invalid("Isi angka tanpa koma");
  return {
    targetId: target.id,
    period: target.period,
    title: target.name,
    unit: target.unit,
    amount,
  };
}

/** Menarik hasil kerja yang belum diperiksa HR. */
export async function deleteReport(user: CurrentUser, id: number) {
  const files = await transaction(async (db) => {
    const [report] = await query<{ status: string }>(
      `SELECT status FROM performance_reports
       WHERE id = ? AND employee_id = ? FOR UPDATE`,
      [id, user.employeeId],
      db,
    );
    if (!report) {
      throw new ApiError(404, "not_found", "Hasil kerja tidak ditemukan.");
    }
    if (report.status !== "pending") {
      throw new ApiError(409, "reviewed", "Hasil kerja ini sudah diperiksa HR");
    }
    const old = await detach(db, "performance_report_id", id);
    await execute("DELETE FROM performance_reports WHERE id = ?", [id], db);
    return old;
  });
  await removeFiles(files);
  return performanceOverview(user);
}
