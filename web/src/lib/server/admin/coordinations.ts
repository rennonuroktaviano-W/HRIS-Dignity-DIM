import "server-only";
import type { PoolConnection } from "mysql2/promise";
import type { OrgCoordination, OrgEnd } from "@/types/structure";
import { ApiError, choice, invalid, text } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query } from "../db";
import { parseId, readId } from "./id";
import { change } from "./structure";

const MAX_NOTE = 60;

/** Garis milik karyawan nonaktif disimpan, tetapi tidak ditampilkan. */
export async function listCoordinations(
  user: CurrentUser,
): Promise<OrgCoordination[]> {
  const rows = await query<{
    id: number;
    fromPerson: number | null;
    fromDivision: number | null;
    toPerson: number | null;
    toDivision: number | null;
    note: string | null;
  }>(
    `SELECT c.id, c.from_employee_id AS fromPerson,
            c.from_division_id AS fromDivision,
            c.to_employee_id AS toPerson, c.to_division_id AS toDivision,
            c.note
     FROM coordinations c
     LEFT JOIN employees f ON f.id = c.from_employee_id
     LEFT JOIN employees t ON t.id = c.to_employee_id
     WHERE c.company_id = ? AND COALESCE(f.is_active, 1)
       AND COALESCE(t.is_active, 1)
     ORDER BY c.id`,
    [user.companyId],
  );
  const end = (person: number | null, division: number | null): OrgEnd =>
    person !== null
      ? { type: "person", id: person }
      : { type: "division", id: division! };
  return rows.map((row) => ({
    id: row.id,
    from: end(row.fromPerson, row.fromDivision),
    to: end(row.toPerson, row.toDivision),
    note: row.note,
  }));
}

function readEnd(form: FormData, side: "from" | "to"): OrgEnd {
  return {
    type: choice(
      form.get(`${side}Type`),
      ["person", "division"] as const,
      "Pilih orang atau divisi",
    ),
    id: readId(parseId(form.get(`${side}Id`))),
  };
}

async function checkEnd(user: CurrentUser, end: OrgEnd, db: PoolConnection) {
  const [found] = await query(
    end.type === "person"
      ? "SELECT id FROM employees WHERE id = ? AND company_id = ? AND is_active"
      : "SELECT id FROM divisions WHERE id = ? AND company_id = ?",
    [end.id, user.companyId],
    db,
  );
  if (!found) throw invalid("Orang atau divisi itu tidak dikenal");
}

const columns = (end: OrgEnd) => [
  end.type === "person" ? end.id : null,
  end.type === "division" ? end.id : null,
];

export async function saveCoordination(user: CurrentUser, form: FormData) {
  const from = readEnd(form, "from");
  const to = readEnd(form, "to");
  const typed = String(form.get("note") ?? "").trim();
  const note = typed ? text(typed, "Isi urusannya", MAX_NOTE) : null;
  if (from.type === to.type && from.id === to.id) {
    throw invalid("Asal dan tujuannya tidak boleh sama");
  }
  await change(user, async (db) => {
    await checkEnd(user, from, db);
    await checkEnd(user, to, db);
    const ends = [...columns(from), ...columns(to)];
    const [same] = await query(
      `SELECT id FROM coordinations
       WHERE company_id = ? AND from_employee_id <=> ?
         AND from_division_id <=> ? AND to_employee_id <=> ?
         AND to_division_id <=> ?`,
      [user.companyId, ...ends],
      db,
    );
    if (same) throw invalid("Garis koordinasi itu sudah ada");
    await execute(
      `INSERT INTO coordinations
         (company_id, from_employee_id, from_division_id, to_employee_id,
          to_division_id, note)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user.companyId, ...ends, note],
      db,
    );
  });
}

export async function deleteCoordination(user: CurrentUser, id: number) {
  const { affectedRows } = await execute(
    "DELETE FROM coordinations WHERE id = ? AND company_id = ?",
    [id, user.companyId],
  );
  if (affectedRows === 0) {
    throw new ApiError(404, "not_found", "Garis itu sudah dihapus.");
  }
}
