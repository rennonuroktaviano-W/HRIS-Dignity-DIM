import "server-only";
import type { PoolConnection } from "mysql2/promise";
import type {
  OrgData,
  OrgDepartment,
  OrgDivision,
  OrgPerson,
  OrgPosition,
} from "@/types/structure";
import { ApiError, invalid, text } from "../api";
import type { CurrentUser } from "../auth";
import { execute, isDuplicate, query, transaction } from "../db";
import { NO_DIVISION } from "../org-names.mjs";
import { parseId, readId } from "./id";

const MAX_PEOPLE = 500;

const notFound = () => new ApiError(404, "not_found", "Data tidak ditemukan.");

export async function listStructure(user: CurrentUser): Promise<OrgData> {
  const company = [user.companyId];
  const [people, departments, divisions, positions] = await Promise.all([
    query<OrgPerson>(
      `SELECT e.id, e.name, e.position, d.id AS divisionId,
              e.manager_id AS managerId
       FROM employees e
       LEFT JOIN divisions d
         ON d.company_id = e.company_id AND d.name = e.division
       WHERE e.company_id = ? AND e.is_active ORDER BY e.name, e.id`,
      company,
    ),
    query<OrgDepartment>(
      "SELECT id, name FROM departments WHERE company_id = ? ORDER BY name",
      company,
    ),
    query<OrgDivision>(
      `SELECT id, name, department_id AS departmentId, head_id AS headId
       FROM divisions WHERE company_id = ? ORDER BY name`,
      company,
    ),
    query<OrgPosition>(
      `SELECT p.id, p.name, COUNT(e.id) AS employees
       FROM positions p
       LEFT JOIN employees e
         ON e.company_id = p.company_id AND e.position = p.name
       WHERE p.company_id = ? GROUP BY p.id, p.name ORDER BY p.name`,
      company,
    ),
  ]);
  return { people, departments, divisions, positions };
}

/** Pilihan nama untuk formulir karyawan. */
export async function structureNames(user: CurrentUser) {
  const names = (table: "divisions" | "positions") =>
    query<{ name: string }>(
      `SELECT name FROM ${table} WHERE company_id = ? ORDER BY name`,
      [user.companyId],
    ).then((rows) => rows.map(({ name }) => name));
  const [positions, divisions] = await Promise.all([
    names("positions"),
    names("divisions"),
  ]);
  return { positions, divisions };
}

/** Mengunci perusahaan, supaya dua HR tidak mengubah susunan bersamaan. */
function change<T>(
  user: CurrentUser,
  action: (db: PoolConnection) => Promise<T>,
) {
  return transaction(async (db) => {
    await query(
      "SELECT id FROM companies WHERE id = ? FOR UPDATE",
      [user.companyId],
      db,
    );
    return action(db);
  }).catch((error) => {
    throw isDuplicate(error) ? invalid("Nama itu sudah ada") : error;
  });
}

function readName(value: unknown, message: string) {
  const name = text(value, message, 100);
  if (name.toLowerCase() === NO_DIVISION.toLowerCase()) {
    throw invalid("Pakai nama lain, ya");
  }
  return name;
}

/** Nama yang tersimpan di satu daftar. Hanya milik perusahaan sendiri. */
async function findName(
  user: CurrentUser,
  table: "departments" | "divisions" | "positions",
  id: number,
  db: PoolConnection,
) {
  const [row] = await query<{ name: string }>(
    `SELECT name FROM ${table} WHERE id = ? AND company_id = ?`,
    [id, user.companyId],
    db,
  );
  if (!row) throw notFound();
  return row.name;
}

export async function saveDepartment(
  user: CurrentUser,
  id: number | null,
  nameInput: unknown,
) {
  const name = readName(nameInput, "Isi nama departemen");
  await change(user, async (db) => {
    if (id === null) {
      await execute(
        "INSERT INTO departments (company_id, name) VALUES (?, ?)",
        [user.companyId, name],
        db,
      );
      return;
    }
    await findName(user, "departments", id, db);
    await execute(
      "UPDATE departments SET name = ? WHERE id = ?",
      [name, id],
      db,
    );
  });
}

/** Divisinya tetap ada, langsung di bawah perusahaan. */
export async function deleteDepartment(user: CurrentUser, id: number) {
  const { affectedRows } = await execute(
    "DELETE FROM departments WHERE id = ? AND company_id = ?",
    [id, user.companyId],
  );
  if (affectedRows === 0) throw notFound();
}

/** Karyawan yang pindah divisi tidak lagi memimpin divisi lamanya. */
export async function dropOldHeads(
  user: CurrentUser,
  ids: number[],
  db: PoolConnection,
) {
  await execute(
    `UPDATE divisions d JOIN employees e ON e.id = d.head_id
     SET d.head_id = NULL
     WHERE d.company_id = ? AND e.division <> d.name
       AND e.id IN (${ids.map(() => "?").join(", ")})`,
    [user.companyId, ...ids],
    db,
  );
}

async function moveTo(
  user: CurrentUser,
  ids: number[],
  division: string,
  db: PoolConnection,
) {
  if (ids.length === 0) return;
  const marks = ids.map(() => "?").join(", ");
  const found = await query(
    `SELECT id FROM employees
     WHERE company_id = ? AND is_active AND id IN (${marks}) FOR UPDATE`,
    [user.companyId, ...ids],
    db,
  );
  if (found.length !== ids.length) {
    throw invalid("Karyawan itu tidak aktif atau tidak dikenal");
  }
  await execute(
    `UPDATE employees SET division = ? WHERE id IN (${marks})`,
    [division, ...ids],
    db,
  );
  await dropOldHeads(user, ids, db);
}

export async function saveDivision(
  user: CurrentUser,
  id: number | null,
  form: FormData,
) {
  const name = readName(form.get("name"), "Isi nama divisi");
  const departmentId = optionalId(form.get("departmentId"));
  const headId = optionalId(form.get("headId"));
  const members = new Set(
    form.getAll("members").map((value) => readId(Number(value))),
  );
  if (members.size > MAX_PEOPLE) {
    throw invalid(`Paling banyak ${MAX_PEOPLE} orang sekali simpan`);
  }
  if (headId !== null) members.add(headId);
  await change(user, async (db) => {
    if (departmentId !== null) {
      await findName(user, "departments", departmentId, db);
    }
    let divisionId = id;
    if (divisionId === null) {
      const { insertId } = await execute(
        `INSERT INTO divisions (company_id, department_id, name)
         VALUES (?, ?, ?)`,
        [user.companyId, departmentId, name],
        db,
      );
      divisionId = insertId;
    } else {
      const oldName = await findName(user, "divisions", divisionId, db);
      await execute(
        "UPDATE divisions SET name = ?, department_id = ? WHERE id = ?",
        [name, departmentId, divisionId],
        db,
      );
      await execute(
        "UPDATE employees SET division = ? WHERE company_id = ? AND division = ?",
        [name, user.companyId, oldName],
        db,
      );
    }
    await moveTo(user, [...members], name, db);
    await execute(
      "UPDATE divisions SET head_id = ? WHERE id = ?",
      [headId, divisionId],
      db,
    );
  });
}

export async function deleteDivision(user: CurrentUser, id: number) {
  await change(user, async (db) => {
    const name = await findName(user, "divisions", id, db);
    await execute(
      "UPDATE employees SET division = ? WHERE company_id = ? AND division = ?",
      [NO_DIVISION, user.companyId, name],
      db,
    );
    await execute("DELETE FROM divisions WHERE id = ?", [id], db);
  });
}

export async function savePosition(
  user: CurrentUser,
  id: number | null,
  nameInput: unknown,
) {
  const name = readName(nameInput, "Isi nama jabatan");
  await change(user, async (db) => {
    if (id === null) {
      await execute(
        "INSERT INTO positions (company_id, name) VALUES (?, ?)",
        [user.companyId, name],
        db,
      );
      return;
    }
    const oldName = await findName(user, "positions", id, db);
    await execute(
      "UPDATE positions SET name = ? WHERE id = ?",
      [name, id],
      db,
    );
    await execute(
      "UPDATE employees SET position = ? WHERE company_id = ? AND position = ?",
      [name, user.companyId, oldName],
      db,
    );
  });
}

export async function deletePosition(user: CurrentUser, id: number) {
  await change(user, async (db) => {
    const name = await findName(user, "positions", id, db);
    const [used] = await query<{ total: number }>(
      `SELECT COUNT(*) AS total FROM employees
       WHERE company_id = ? AND position = ?`,
      [user.companyId, name],
      db,
    );
    if (used.total > 0) {
      throw invalid(`${name} masih dipakai ${used.total} karyawan`);
    }
    await execute("DELETE FROM positions WHERE id = ?", [id], db);
  });
}

function optionalId(value: unknown) {
  return value ? readId(parseId(value)) : null;
}

/** Menyimpan jabatan, divisi, atasan, dan peran head untuk satu orang. */
export async function savePlacement(
  user: CurrentUser,
  id: number,
  form: FormData,
) {
  const positionId = readId(parseId(form.get("positionId")));
  const divisionId = optionalId(form.get("divisionId"));
  const managerId = optionalId(form.get("managerId"));
  const isHead = form.get("isHead") === "on";
  if (isHead && divisionId === null) throw invalid("Pilih divisinya dulu");
  await change(user, async (db) => {
    await checkManager(user, id, managerId, db);
    const position = await findName(user, "positions", positionId, db);
    const division =
      divisionId === null
        ? NO_DIVISION
        : await findName(user, "divisions", divisionId, db);
    await moveTo(user, [id], division, db);
    await execute(
      "UPDATE employees SET position = ?, manager_id = ? WHERE id = ?",
      [position, managerId, id],
      db,
    );
    if (isHead) {
      await execute(
        "UPDATE divisions SET head_id = ? WHERE id = ?",
        [id, divisionId],
        db,
      );
    } else {
      await execute(
        "UPDATE divisions SET head_id = NULL WHERE head_id = ?",
        [id],
        db,
      );
    }
  });
}

/**
 * Menolak atasan yang tidak dikenal atau berada di bawah tim orang itu sendiri.
 * Semua karyawan dikunci dulu, supaya dua perubahan bersamaan tidak membentuk
 * lingkaran.
 */
export async function checkManager(
  user: CurrentUser,
  employeeId: number,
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
  if (!managers.has(employeeId)) throw notFound();
  if (managerId !== null && !managers.has(managerId)) {
    throw invalid("Atasan tidak dikenal");
  }
  const seen = new Set<number>();
  for (
    let id = managerId;
    id !== null && !seen.has(id);
    id = managers.get(id) ?? null
  ) {
    if (id === employeeId) {
      throw invalid(
        id === managerId
          ? "Karyawan tidak bisa menjadi atasan dirinya sendiri"
          : "Atasan itu ada di bawah tim orang ini",
      );
    }
    seen.add(id);
  }
}
