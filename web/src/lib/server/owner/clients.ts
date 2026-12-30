import "server-only";
import type { PoolConnection } from "mysql2/promise";
import type { Client } from "@/types/admin";
import type { ThemeName } from "@/utils/themes";
import { ApiError, invalid, text } from "../api";
import { execute, isDuplicate, query, transaction } from "../db";
import { readTheme, readTimezone, readWorkHours } from "../schedule";
import { toLocal } from "../time";
import { removeUpload } from "../uploads";
import { paginate, searchPattern } from "../list";
import { OWNER_TIMEZONE } from "./timezone";

const notFound = () => new ApiError(404, "not_found", "Perusahaan tidak ditemukan.");

const local = (date: Date | null) => date && toLocal(date, OWNER_TIMEZONE);

export async function listClients(search: string, pageInput: number) {
  const pattern = searchPattern(search);
  const [counts] = await query<{ total: number; active: number | null }>(
    `SELECT COUNT(*) AS total, SUM(is_active) AS active FROM companies
     WHERE name LIKE ? OR code LIKE ?`,
    [pattern, pattern],
  );
  const { page, pages, limit } = paginate(counts.total, pageInput);
  const rows = await query<{
    id: number;
    name: string;
    code: string;
    theme: ThemeName;
    logoPath: string | null;
    is_active: number;
    employees: number;
    hr: number;
  }>(
    `SELECT c.id, c.name, c.code, c.theme, c.logo_path AS logoPath, c.is_active,
            (SELECT COUNT(*) FROM employees e
             WHERE e.company_id = c.id AND e.is_active) AS employees,
            (SELECT COUNT(*) FROM admins a WHERE a.company_id = c.id) AS hr
     FROM companies c WHERE c.name LIKE ? OR c.code LIKE ?
     ORDER BY c.is_active DESC, c.name, c.id
     ${limit}`,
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
    theme: ThemeName;
    logo_path: string | null;
    timezone: string;
    work_start: string;
    work_end: string;
    is_active: number;
    created_at: Date;
    employees: number;
    offices: number;
    last_login_at: Date | null;
  }>(
    `SELECT c.id, c.name, c.code, c.theme, c.logo_path, c.timezone, c.work_start, c.work_end,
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
    `SELECT u.id, COALESCE(e.name, u.login_name) AS name, u.is_active,
            u.last_login_at
     FROM admins a
     JOIN users u ON u.company_id = a.company_id AND u.login_name = a.login_name
     LEFT JOIN employees e ON e.id = u.employee_id
     WHERE a.company_id = ? ORDER BY u.is_active DESC, name`,
    [id],
  );
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    theme: row.theme,
    logoPath: row.logo_path,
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

function readClient(form: FormData): Omit<Client, "id"> {
  const code = text(form.get("code"), "Isi kode perusahaan", 20).toUpperCase();
  if (!/^[A-Z0-9]+(-[A-Z0-9]+)*$/.test(code) || code.length < 3) {
    throw invalid("Kode memakai huruf, angka, dan tanda hubung, minimal 3.");
  }
  return {
    name: text(form.get("name"), "Isi nama perusahaan", 150),
    code,
    ...readWorkHours(form),
    theme: readTheme(form),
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

export async function createClient(form: FormData): Promise<number> {
  const client = readClient(form);
  const timezone = readTimezone(form);
  return transaction(async (db) => {
    await checkCode(client.code, 0, db);
    const { insertId } = await execute(
      `INSERT INTO companies (code, name, timezone, work_start, work_end, theme)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        client.code,
        client.name,
        timezone,
        client.workStart,
        client.workEnd,
        client.theme,
      ],
      db,
    );
    return insertId;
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
      `UPDATE companies SET code = ?, name = ?, work_start = ?, work_end = ?,
         theme = ? WHERE id = ?`,
      [
        client.code,
        client.name,
        client.workStart,
        client.workEnd,
        client.theme,
        id,
      ],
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

// Urutannya mengikuti hubungan antartabel. Sesi, akses HR, dan catatan baca
// pengumuman ikut terhapus bersama akunnya.
const DELETE_STEPS = [
  `DELETE l FROM attendance_logs l
   JOIN attendances a ON a.id = l.attendance_id
   JOIN employees e ON e.id = a.employee_id WHERE e.company_id = ?`,
  `DELETE a FROM attendances a
   JOIN employees e ON e.id = a.employee_id WHERE e.company_id = ?`,
  `DELETE a FROM attachments a
   JOIN employees e ON e.id = a.employee_id WHERE e.company_id = ?`,
  `DELETE r FROM leave_requests r
   JOIN employees e ON e.id = r.employee_id WHERE e.company_id = ?`,
  `DELETE r FROM resignations r
   JOIN employees e ON e.id = r.employee_id WHERE e.company_id = ?`,
  `DELETE m FROM ticket_messages m JOIN tickets t ON t.id = m.ticket_id
   JOIN employees e ON e.id = t.employee_id WHERE e.company_id = ?`,
  ...[
    "tickets",
    "medical_claims",
    "payslips",
    "payrolls",
    "employee_documents",
    "plans",
    "performance_reports",
    "performance_targets",
    "facility_loans",
    "employee_profiles",
    "employee_addresses",
    "employee_families",
    "employee_educations",
    "employee_contracts",
    "employee_increments",
    "employee_assets",
    "employee_exits",
  ].map(
    (table) =>
      `DELETE x FROM ${table} x
       JOIN employees e ON e.id = x.employee_id WHERE e.company_id = ?`,
  ),
  `DELETE q FROM leave_quotas q
   JOIN employees e ON e.id = q.employee_id WHERE e.company_id = ?`,
  "DELETE FROM announcements WHERE company_id = ?",
  "DELETE FROM company_regulations WHERE company_id = ?",
  "DELETE FROM facility_items WHERE company_id = ?",
  "DELETE FROM holidays WHERE company_id = ?",
  "DELETE FROM users WHERE company_id = ?",
  "DELETE FROM divisions WHERE company_id = ?",
  "DELETE FROM departments WHERE company_id = ?",
  "DELETE FROM positions WHERE company_id = ?",
  "UPDATE employees SET manager_id = NULL WHERE company_id = ?",
  "DELETE FROM employees WHERE company_id = ?",
  "DELETE FROM offices WHERE company_id = ?",
  "DELETE FROM companies WHERE id = ?",
];

/** Menghapus perusahaan dan semua datanya. Tidak bisa dikembalikan. */
export async function deleteClient(id: number, typedCode: unknown) {
  const files = await transaction(async (db) => {
    const [company] = await query<{ code: string }>(
      "SELECT code FROM companies WHERE id = ? FOR UPDATE",
      [id],
      db,
    );
    if (!company) throw notFound();
    if (
      typeof typedCode !== "string" ||
      typedCode.trim().toUpperCase() !== company.code.toUpperCase()
    ) {
      throw invalid("Kode perusahaan tidak cocok");
    }
    const uploads = await query<{ path: string }>(
      `SELECT l.photo_path AS path FROM attendance_logs l
       JOIN attendances a ON a.id = l.attendance_id
       JOIN employees e ON e.id = a.employee_id WHERE e.company_id = ?
       UNION ALL
       SELECT r.attachment_path FROM leave_requests r
       JOIN employees e ON e.id = r.employee_id
       WHERE e.company_id = ? AND r.attachment_path IS NOT NULL
       UNION ALL
       SELECT logo_path FROM companies
       WHERE id = ? AND logo_path IS NOT NULL
       UNION ALL
       SELECT file_path FROM company_regulations
       WHERE company_id = ? AND file_path IS NOT NULL
       UNION ALL
       SELECT m.receipt_path FROM medical_claims m
       JOIN employees e ON e.id = m.employee_id WHERE e.company_id = ?
       UNION ALL
       SELECT p.file_path FROM payslips p
       JOIN employees e ON e.id = p.employee_id WHERE e.company_id = ?
       UNION ALL
       SELECT d.file_path FROM employee_documents d
       JOIN employees e ON e.id = d.employee_id WHERE e.company_id = ?
       UNION ALL
       SELECT a.file_path FROM attachments a
       JOIN employees e ON e.id = a.employee_id WHERE e.company_id = ?
       UNION ALL
       SELECT photo_path FROM facility_items
       WHERE company_id = ? AND photo_path IS NOT NULL
       UNION ALL
       SELECT picture FROM employees
       WHERE company_id = ? AND picture NOT LIKE 'avatar/%'`,
      Array.from({ length: 10 }, () => id),
      db,
    );
    for (const sql of DELETE_STEPS) await execute(sql, [id], db);
    return uploads;
  });
  // File dihapus terakhir, supaya tidak hilang kalau databasenya gagal.
  for (const file of files) {
    await removeUpload(file.path).catch((error) =>
      console.error("File belum terhapus", error),
    );
  }
}
