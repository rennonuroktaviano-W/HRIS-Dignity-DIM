import "server-only";
import type { NewLogin } from "@/types/admin";
import { explainDuplicate, replacePassword } from "../admin/employees";
import { parseId } from "../admin/id";
import { ApiError, invalid, text } from "../api";
import { execute, query, transaction } from "../db";
import { registerNames } from "../org-names.mjs";
import { hashPassword, newPassword } from "../password.mjs";
import { toLocal } from "../time";
import { freeUsername } from "../username.mjs";
import { paginate, searchPattern } from "../list";
import { OWNER_TIMEZONE } from "./timezone";

const FROM = `FROM admins a
  JOIN users u ON u.company_id = a.company_id AND u.login_name = a.login_name
  JOIN companies c ON c.id = a.company_id
  LEFT JOIN employees e ON e.id = u.employee_id
  WHERE (COALESCE(e.name, u.login_name) LIKE ? OR c.name LIKE ? OR c.code LIKE ?)`;

export async function listHr(search: string, pageInput: number) {
  const values = Array<string>(3).fill(searchPattern(search));
  const [{ total }] = await query<{ total: number }>(
    `SELECT COUNT(*) AS total ${FROM}`,
    values,
  );
  const { page, pages, limit } = paginate(total, pageInput);
  const rows = await query<{
    id: number;
    name: string;
    company: string;
    code: string;
    is_active: number;
    last_login_at: Date | null;
  }>(
    `SELECT u.id, COALESCE(e.name, u.login_name) AS name, c.name AS company, c.code,
            u.is_active AND c.is_active AS is_active, u.last_login_at
     ${FROM} ORDER BY c.name, c.id, name ${limit}`,
    values,
  );
  return {
    total,
    page,
    pages,
    accounts: rows.map(({ is_active, last_login_at, ...row }) => ({
      ...row,
      isActive: Boolean(is_active),
      lastLoginAt: last_login_at && toLocal(last_login_at, OWNER_TIMEZONE),
    })),
  };
}

/** Perusahaan aktif untuk pilihan di formulir akun HR. */
export const listActiveClients = () =>
  query<{ id: number; name: string; code: string }>(
    "SELECT id, name, code FROM companies WHERE is_active ORDER BY name, id",
  );

/** Membuat akun HR baru. HR juga tercatat sebagai karyawan perusahaannya. */
export async function createHr(form: FormData): Promise<NewLogin> {
  const companyId = parseId(form.get("companyId"));
  if (companyId === null) throw invalid("Pilih perusahaan");
  const name = text(form.get("name"), "Isi nama HR", 150);
  const number = text(form.get("number"), "Isi NIK karyawan", 30);
  const password = newPassword();
  const passwordHash = await hashPassword(password);
  return transaction(async (db) => {
    const [company] = await query<{ code: string }>(
      "SELECT code FROM companies WHERE id = ? AND is_active FOR UPDATE",
      [companyId],
      db,
    );
    if (!company) throw invalid("Perusahaan itu tidak aktif");
    const employee = await execute(
      `INSERT INTO employees (company_id, employee_number, name, position,
         division) VALUES (?, ?, ?, 'HR', 'HR')`,
      [companyId, number, name],
      db,
    );
    const username = await freeUsername(db, companyId, name);
    await execute(
      `INSERT INTO users (company_id, employee_id, login_name, password_hash)
       VALUES (?, ?, ?, ?)`,
      [companyId, employee.insertId, username, passwordHash],
      db,
    );
    await execute(
      "INSERT INTO admins (company_id, login_name) VALUES (?, ?)",
      [companyId, username],
      db,
    );
    await registerNames(db, companyId);
    return {
      employeeId: employee.insertId,
      companyCode: company.code,
      name: username,
      password,
    };
  }).catch(explainDuplicate);
}

/** Password baru untuk akun HR klien. Akun karyawan diurus HR-nya sendiri. */
export async function resetHrPassword(userId: number): Promise<NewLogin> {
  const password = newPassword();
  const passwordHash = await hashPassword(password);
  return transaction(async (db) => {
    const [account] = await query<{
      name: string;
      employeeId: number;
      companyCode: string;
    }>(
      `SELECT u.login_name AS name, u.employee_id AS employeeId,
              c.code AS companyCode
       FROM users u
       JOIN admins a
         ON a.company_id = u.company_id AND a.login_name = u.login_name
       JOIN companies c ON c.id = u.company_id
       WHERE u.id = ? AND u.is_active`,
      [userId],
      db,
    );
    if (!account) {
      throw new ApiError(404, "not_found", "Akun HR tidak ditemukan.");
    }
    await replacePassword(userId, passwordHash, db);
    return { ...account, password };
  });
}
