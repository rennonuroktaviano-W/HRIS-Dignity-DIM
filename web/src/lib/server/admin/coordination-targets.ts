import "server-only";
import type { PoolConnection } from "mysql2/promise";
import { invalid } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query } from "../db";
import { parseId, readId } from "./id";

const readIds = (form: FormData, name: string) => [
  ...new Set(form.getAll(name).map((value) => readId(parseId(value)))),
];

/**
 * Isian "Koordinasi kepada" milik satu orang. Yang dikirim hanya perubahannya,
 * supaya garis yang ditambahkan HR lain tidak ikut terhapus.
 */
export async function saveTargets(
  user: CurrentUser,
  employeeId: number,
  form: FormData,
  db: PoolConnection,
) {
  const added = readIds(form, "addCoordination");
  const removed = readIds(form, "removeCoordination");
  if (removed.length > 0) {
    await execute(
      `DELETE FROM coordinations
       WHERE company_id = ? AND from_employee_id = ?
         AND id IN (${removed.map(() => "?").join(", ")})`,
      [user.companyId, employeeId, ...removed],
      db,
    );
  }
  if (added.length === 0) return;
  if (added.includes(employeeId)) {
    throw invalid("Tidak bisa berkoordinasi kepada diri sendiri");
  }
  const marks = added.map(() => "?").join(", ");
  const known = await query<{ id: number }>(
    `SELECT id FROM employees
     WHERE company_id = ? AND is_active AND id IN (${marks})`,
    [user.companyId, ...added],
    db,
  );
  if (known.length !== added.length) throw invalid("Karyawan itu tidak dikenal");
  const existing = await query<{ id: number }>(
    `SELECT to_employee_id AS id FROM coordinations
     WHERE company_id = ? AND from_employee_id = ?
       AND to_employee_id IN (${marks})`,
    [user.companyId, employeeId, ...added],
    db,
  );
  for (const id of added) {
    if (existing.some((row) => row.id === id)) continue;
    await execute(
      `INSERT INTO coordinations (company_id, from_employee_id, to_employee_id)
       VALUES (?, ?, ?)`,
      [user.companyId, employeeId, id],
      db,
    );
  }
}
