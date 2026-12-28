import "server-only";
import type { PoolConnection } from "mysql2/promise";
import type { OrgPerson } from "@/utils/org-tree";
import { ApiError, invalid } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query, transaction } from "../db";

export const listStructure = (user: CurrentUser) =>
  query<OrgPerson>(
    `SELECT id, name, position, division, manager_id AS managerId
     FROM employees WHERE company_id = ? AND is_active ORDER BY name, id`,
    [user.companyId],
  );

/**
 * Menolak atasan yang berada di bawah timnya sendiri. Semua karyawan dikunci
 * dulu, supaya dua perubahan bersamaan tidak membentuk lingkaran.
 */
export async function checkManager(
  user: CurrentUser,
  ids: number[],
  managerId: number | null,
  db: PoolConnection,
) {
  const people = await query<{ id: number; managerId: number | null }>(
    `SELECT id, manager_id AS managerId FROM employees
     WHERE company_id = ? ORDER BY id FOR UPDATE`,
    [user.companyId],
    db,
  );
  const managers = new Map(people.map((row) => [row.id, row.managerId]));
  if (ids.some((id) => !managers.has(id))) {
    throw new ApiError(404, "not_found", "Karyawan tidak ditemukan.");
  }
  const seen = new Set<number>();
  for (
    let id = managerId;
    id !== null && !seen.has(id);
    id = managers.get(id) ?? null
  ) {
    if (ids.includes(id)) {
      throw invalid(
        id === managerId
          ? "Karyawan tidak bisa menjadi atasan dirinya sendiri"
          : "Atasan itu ada di bawah tim orang ini",
      );
    }
    seen.add(id);
  }
}

export async function setManager(
  user: CurrentUser,
  ids: number[],
  managerId: number | null,
) {
  if (ids.length === 0) throw invalid("Pilih karyawan dulu");
  await transaction(async (db) => {
    await checkManager(user, ids, managerId, db);
    if (managerId !== null) {
      const [manager] = await query(
        "SELECT id FROM employees WHERE id = ? AND company_id = ? AND is_active",
        [managerId, user.companyId],
        db,
      );
      if (!manager) throw invalid("Atasan tidak dikenal");
    }
    await execute(
      `UPDATE employees SET manager_id = ?
       WHERE company_id = ? AND id IN (${ids.map(() => "?").join(", ")})`,
      [managerId, user.companyId, ...ids],
      db,
    );
  });
}
