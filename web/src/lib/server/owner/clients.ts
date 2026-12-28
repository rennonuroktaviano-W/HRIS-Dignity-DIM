import "server-only";
import type { PoolConnection } from "mysql2/promise";
import type { Client, NewLogin } from "@/types/admin";
import { replacePassword } from "../admin/employees";
import { ApiError, choice, invalid, text } from "../api";
import { execute, isDuplicate, query, transaction } from "../db";
import { hashPassword, newPassword } from "../password.mjs";
import { toLocal } from "../time";

const PAGE_SIZE = 20;
/** Zona waktu yang dipakai di halaman pemilik. */
const OWNER_TIMEZONE = "Asia/Jakarta";

export const TIMEZONES = [
  "Asia/Jakarta",
  "Asia/Makassar",
  "Asia/Jayapura",
] as const;

const notFound = () => new ApiError(404, "not_found", "Klien tidak ditemukan.");

const local = (date: Date | null) => date && toLocal(date, OWNER_TIMEZONE);

export async function listClients(search: string, pageInput: number) {
  const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
  const [counts] = await query<{ total: number; active: number | null }>(
    `SELECT COUNT(*) AS total, SUM(is_active) AS active FROM companies
     WHERE name LIKE ? OR code LIKE ?`,
    [pattern, pattern],
  );
  const pages = Math.max(1, Math.ceil(counts.total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.trunc(pageInput) || 1), pages);
  const rows = await query<{
    id: number;
    name: string;
    code: string;
    is_active: number;
    employees: number;
    hr: string | null;
  }>(
    `SELECT c.id, c.name, c.code, c.is_active,
            (SELECT COUNT(*) FROM employees e
             WHERE e.company_id = c.id AND e.is_active) AS employees,
            (SELECT GROUP_CONCAT(a.login_name ORDER BY a.login_name SEPARATOR ', ')
             FROM admins a WHERE a.company_id = c.id) AS hr
     FROM companies c WHERE c.name LIKE ? OR c.code LIKE ?
     ORDER BY c.is_active DESC, c.name, c.id
     LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    [pattern, pattern],
  );
  return {
    total: counts.total,
    active: Number(counts.active),
    page,
    pages,
    clients: rows.map(({ is_active, ...row }) => ({
      ...row,
      isActive: Boolean(is_active),
    })),
  };
}

export async function findClient(id: number) {
  const [row] = await query<{
    id: number;
    name: string;
    code: string;
    timezone: string;
    work_start: string;
    work_end: string;
    is_active: number;
    created_at: Date;
    employees: number;
    offices: number;
    last_login_at: Date | null;
  }>(
    `SELECT c.id, c.name, c.code, c.timezone, c.work_start, c.work_end,
            c.is_active, c.created_at,
            (SELECT COUNT(*) FROM employees e
             WHERE e.company_id = c.id AND e.is_active) AS employees,
            (SELECT COUNT(*) FROM offices o
             WHERE o.company_id = c.id AND o.is_active) AS offices,
            (SELECT MAX(u.last_login_at) FROM users u
             WHERE u.company_id = c.id) AS last_login_at
     FROM companies c WHERE c.id = ?`,
    [id],
  );
  if (!row) return null;
  const hr = await query<{
    id: number;
    name: string;
    is_active: number;
    last_login_at: Date | null;
  }>(
    `SELECT u.id, u.login_name AS name, u.is_active, u.last_login_at
     FROM admins a
     JOIN users u ON u.company_id = a.company_id AND u.login_name = a.login_name
     WHERE a.company_id = ? ORDER BY u.is_active DESC, u.login_name`,
    [id],
  );
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    timezone: row.timezone,
    workStart: row.work_start.slice(0, 5),
    workEnd: row.work_end.slice(0, 5),
    isActive: Boolean(row.is_active),
    createdAt: toLocal(row.created_at, OWNER_TIMEZONE),
    employees: row.employees,
    offices: row.offices,
    lastLoginAt: local(row.last_login_at),
    hr: hr.map((account) => ({
      id: account.id,
      name: account.name,
      isActive: Boolean(account.is_active),
      lastLoginAt: local(account.last_login_at),
    })),
  };
}

function readTime(value: unknown, message: string): string {
  if (typeof value !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw invalid(message);
  }
  return value;
}

function readClient(form: FormData): Omit<Client, "id"> {
  const code = text(form.get("code"), "Isi kode perusahaan", 20).toUpperCase();
  if (!/^[A-Z0-9]+(-[A-Z0-9]+)*$/.test(code) || code.length < 3) {
    throw invalid("Kode memakai huruf, angka, dan tanda hubung, minimal 3.");
  }
  const workStart = readTime(form.get("workStart"), "Isi jam masuk");
  const workEnd = readTime(form.get("workEnd"), "Isi jam pulang");
  if (workEnd <= workStart) throw invalid("Jam pulang harus setelah jam masuk");
  return {
    name: text(form.get("name"), "Isi nama perusahaan", 150),
    code,
    workStart,
    workEnd,
  };
}

const codeTaken = () => invalid("Kode perusahaan itu sudah dipakai");

/** Login mengabaikan tanda hubung, jadi ABC-1 dan ABC1 dianggap sama. */
async function checkCode(code: string, id: number, db: PoolConnection) {
  const [taken] = await query(
    "SELECT id FROM companies WHERE REPLACE(code, '-', '') = ? AND id <> ?",
    [code.replaceAll("-", ""), id],
    db,
  );
  if (taken) throw codeTaken();
}

function explainDuplicate(error: unknown): never {
  throw isDuplicate(error) ? codeTaken() : error;
}

/** Membuat perusahaan beserta akun HR pertamanya. */
export async function createClient(
  form: FormData,
): Promise<NewLogin & { clientId: number }> {
  const client = readClient(form);
  const timezone = choice(form.get("timezone"), TIMEZONES, "Pilih zona waktu");
  const hrName = text(form.get("hrName"), "Isi nama HR", 150);
  const hrNumber = text(form.get("hrNumber"), "Isi NIK HR", 30);
  const password = newPassword();
  const passwordHash = await hashPassword(password);
  return transaction(async (db) => {
    await checkCode(client.code, 0, db);
    const company = await execute(
      `INSERT INTO companies (code, name, timezone, work_start, work_end)
       VALUES (?, ?, ?, ?, ?)`,
      [client.code, client.name, timezone, client.workStart, client.workEnd],
      db,
    );
    const employee = await execute(
      `INSERT INTO employees (company_id, employee_number, name, position,
         division) VALUES (?, ?, ?, 'HR', 'HR')`,
      [company.insertId, hrNumber, hrName],
      db,
    );
    await execute(
      `INSERT INTO users (company_id, employee_id, login_name, password_hash)
       VALUES (?, ?, ?, ?)`,
      [company.insertId, employee.insertId, hrName, passwordHash],
      db,
    );
    await execute(
      "INSERT INTO admins (company_id, login_name) VALUES (?, ?)",
      [company.insertId, hrName],
      db,
    );
    return {
      clientId: company.insertId,
      employeeId: employee.insertId,
      companyCode: client.code,
      name: hrName,
      password,
    };
  }).catch(explainDuplicate);
}

export async function updateClient(id: number, form: FormData) {
  const client = readClient(form);
  await transaction(async (db) => {
    const [found] = await query(
      "SELECT id FROM companies WHERE id = ? FOR UPDATE",
      [id],
      db,
    );
    if (!found) throw notFound();
    await checkCode(client.code, id, db);
    await execute(
      `UPDATE companies SET code = ?, name = ?, work_start = ?, work_end = ?
       WHERE id = ?`,
      [client.code, client.name, client.workStart, client.workEnd, id],
      db,
    );
  }).catch(explainDuplicate);
}

/** Klien nonaktif tidak bisa masuk, tetapi datanya tetap tersimpan. */
export async function setClientActive(id: number, isActive: boolean) {
  await transaction(async (db) => {
    const [found] = await query(
      "SELECT id FROM companies WHERE id = ? FOR UPDATE",
      [id],
      db,
    );
    if (!found) throw notFound();
    await execute(
      "UPDATE companies SET is_active = ? WHERE id = ?",
      [isActive, id],
      db,
    );
    if (!isActive) {
      await execute(
        `DELETE FROM sessions WHERE user_id IN
           (SELECT id FROM users WHERE company_id = ?)`,
        [id],
        db,
      );
    }
  });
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
