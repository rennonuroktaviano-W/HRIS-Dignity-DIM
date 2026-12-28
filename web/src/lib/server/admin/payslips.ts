import "server-only";
import { longMonth } from "@/utils/format";
import { ApiError, invalid } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query, transaction } from "../db";
import { paginate, searchPattern } from "../list";
import { notify } from "../notifications";
import { readPeriod } from "../periods";
import { PICTURE } from "../pictures";
import { removeUpload, saveDocument } from "../uploads";

/** Karyawan aktif dengan slip gajinya di satu bulan. */
export async function listCompanyPayslips(
  user: CurrentUser,
  input: { period: string; search: string; page: number },
) {
  const from = `FROM employees e
     LEFT JOIN payslips p ON p.employee_id = e.id AND p.period = ?
     WHERE e.company_id = ? AND (e.is_active OR p.id IS NOT NULL)
       AND (e.name LIKE ? OR e.employee_number LIKE ?)`;
  const pattern = searchPattern(input.search);
  const values = [input.period, user.companyId, pattern, pattern];
  const [counts] = await query<{ total: number; filled: number }>(
    `SELECT COUNT(*) AS total, COUNT(p.id) AS filled ${from}`,
    values,
  );
  const { page, pages, limit } = paginate(counts.total, input.page);
  const rows = await query<{
    employeeId: number;
    name: string;
    picture: string | null;
    number: string;
    id: number | null;
    size: number | null;
  }>(
    `SELECT e.id AS employeeId, e.name, ${PICTURE},
            e.employee_number AS number, p.id,
            p.file_size AS size ${from}
     ORDER BY e.name, e.id ${limit}`,
    values,
  );
  return { ...counts, page, pages, rows };
}

export async function findPayslip(user: CurrentUser, id: number) {
  const [row] = await query<{ name: string; period: string; path: string }>(
    `SELECT e.name, p.period, p.file_path AS path
     FROM payslips p JOIN employees e ON e.id = p.employee_id
     WHERE p.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  return row ?? null;
}

/** Mengunggah slip gaji. Slip di bulan yang sama diganti. */
export async function savePayslip(user: CurrentUser, form: FormData) {
  const period = readPeriod(user, form.get("period"));
  const employeeId = Number(form.get("employeeId"));
  const file = form.get("file");
  if (!(file instanceof File)) throw invalid("Pilih file PDF");
  const path = await saveDocument(file, "slip-gaji");
  try {
    const old = await transaction(async (db) => {
      const [employee] = await query(
        "SELECT id FROM employees WHERE id = ? AND company_id = ? FOR UPDATE",
        [employeeId, user.companyId],
        db,
      );
      if (!employee) {
        throw new ApiError(404, "not_found", "Karyawan tidak ditemukan.");
      }
      const [current] = await query<{ path: string }>(
        `SELECT file_path AS path FROM payslips
         WHERE employee_id = ? AND period = ?`,
        [employeeId, period],
        db,
      );
      await execute(
        `INSERT INTO payslips (employee_id, period, file_path, file_size)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE file_path = VALUES(file_path),
           file_size = VALUES(file_size), created_at = UTC_TIMESTAMP()`,
        [employeeId, period, path, file.size],
        db,
      );
      return current?.path;
    });
    if (old) await removeUpload(old);
    await notify(
      { employeeId },
      {
        type: "payslip",
        title: `Slip gaji ${longMonth(period)}`,
        body: old
          ? "HR mengganti slip gajimu dengan yang baru."
          : "Slip gajimu sudah bisa dibuka.",
      },
    );
  } catch (error) {
    await removeUpload(path);
    throw error;
  }
}

export async function deletePayslip(user: CurrentUser, id: number) {
  const payslip = await findPayslip(user, id);
  if (!payslip) {
    throw new ApiError(404, "not_found", "Slip gaji tidak ditemukan.");
  }
  await execute("DELETE FROM payslips WHERE id = ?", [id]);
  await removeUpload(payslip.path);
}
