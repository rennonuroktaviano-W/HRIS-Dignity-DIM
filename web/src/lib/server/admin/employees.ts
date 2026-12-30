import "server-only";
import type { PoolConnection } from "mysql2/promise";
import type { EmployeeDetail, NewLogin, Option } from "@/types/admin";
import { ApiError, invalid, text } from "../api";
import type { CurrentUser } from "../auth";
import { LEADING_HEAD, MANAGER_OF_EMPLOYEE } from "../division-head";
import { execute, isDuplicate, query, transaction } from "../db";
import { leaveBalance } from "../leave";
import { hashPassword, newPassword } from "../password.mjs";
import { PICTURE } from "../pictures";
import { isDate, localDate } from "../time";
import { registerNames } from "../org-names.mjs";
import { freeUsername, isUsername } from "../username.mjs";
import { parseId } from "./id";
import {
  checkManager,
  dropOldHeads,
  leaveOldDepartments,
  structureNames,
} from "./structure";

const PAGE_SIZE = 20;

const notFound = () =>
  new ApiError(404, "not_found", "Karyawan tidak ditemukan.");

export async function listEmployees(
  user: CurrentUser,
  search: string,
  requestedPage: number,
) {
  const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
  const where =
    "e.company_id = ? AND (e.name LIKE ? OR e.employee_number LIKE ?)";
  const values = [user.companyId, pattern, pattern];
  const [counts] = await query<{ total: number; active: number }>(
    `SELECT COUNT(*) AS total, COALESCE(SUM(e.is_active), 0) AS active
     FROM employees e WHERE ${where}`,
    values,
  );
  const pages = Math.max(1, Math.ceil(counts.total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.trunc(requestedPage) || 1), pages);
  const rows = await query<{
    id: number;
    name: string;
    picture: string | null;
    number: string;
    position: string;
    office: string | null;
    can_work_outside: number;
    is_active: number;
    is_hr: number;
  }>(
    `SELECT e.id, e.name, ${PICTURE}, e.employee_number AS number, e.position,
            o.name AS office, e.can_work_outside, e.is_active,
            ad.login_name IS NOT NULL AS is_hr
     FROM employees e
     LEFT JOIN offices o ON o.id = e.office_id
     LEFT JOIN users u ON u.employee_id = e.id
     LEFT JOIN admins ad
       ON ad.company_id = u.company_id AND ad.login_name = u.login_name
     WHERE ${where}
     ORDER BY e.is_active DESC, e.name, e.id
     LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    values,
  );
  return {
    total: counts.total,
    active: Number(counts.active),
    page,
    pages,
    first: (page - 1) * PAGE_SIZE + 1,
    employees: rows.map((row) => ({
      id: row.id,
      name: row.name,
      picture: row.picture,
      number: row.number,
      position: row.position,
      office: row.office,
      canWorkOutside: Boolean(row.can_work_outside),
      isActive: Boolean(row.is_active),
      isHr: Boolean(row.is_hr),
    })),
  };
}

export async function findEmployee(
  user: CurrentUser,
  id: number,
): Promise<EmployeeDetail | null> {
  const [row] = await query<
    Omit<EmployeeDetail, "canWorkOutside" | "isHr" | "isActive"> & {
      can_work_outside: number;
      is_active: number;
      is_hr: number;
    }
  >(
    `SELECT e.id, e.name, ${PICTURE}, u.login_name AS loginName,
            e.employee_number AS number, e.position, e.division,
            dp.name AS department, e.joined_on AS joinedOn, e.office_id AS officeId, o.name AS office,
            e.manager_id AS managerId, m.name AS manager,
            ${LEADING_HEAD} AS head, c.code AS companyCode,
            e.can_work_outside, e.is_active,
            ad.login_name IS NOT NULL AS is_hr
     FROM employees e
     JOIN companies c ON c.id = e.company_id
     LEFT JOIN users u ON u.employee_id = e.id
     LEFT JOIN admins ad
       ON ad.company_id = u.company_id AND ad.login_name = u.login_name
     LEFT JOIN offices o ON o.id = e.office_id
     LEFT JOIN departments dp ON dp.id = e.department_id
     ${MANAGER_OF_EMPLOYEE}
     WHERE e.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  if (!row) return null;
  const { can_work_outside, is_active, is_hr, ...detail } = row;
  return {
    ...detail,
    canWorkOutside: Boolean(can_work_outside),
    isActive: Boolean(is_active),
    isHr: Boolean(is_hr),
  };
}

/** Hitungan bulan berjalan untuk halaman detail. */
export async function monthSummary(user: CurrentUser, employeeId: number) {
  const today = localDate(new Date(), user.timezone);
  const [[days], leave] = await Promise.all([
    query<{ present: number; late: number }>(
      `SELECT COUNT(*) AS present, COALESCE(SUM(a.status = 'late'), 0) AS late
       FROM attendances a
       JOIN employees e ON e.id = a.employee_id AND e.company_id = ?
       WHERE a.employee_id = ? AND a.work_date BETWEEN ? AND ?`,
      [user.companyId, employeeId, `${today.slice(0, 8)}01`, today],
    ),
    leaveBalance(employeeId, Number(today.slice(0, 4))),
  ]);
  return {
    present: days.present,
    late: Number(days.late),
    leaveLeft: Math.max(0, leave.quota - leave.used),
  };
}

/** Pilihan kantor, atasan, jabatan, dan divisi untuk formulir. */
export async function employeeOptions(user: CurrentUser, employeeId?: number) {
  const [offices, managers, names] = await Promise.all([
    query<Option>(
      "SELECT id, name FROM offices WHERE company_id = ? AND is_active ORDER BY name",
      [user.companyId],
    ),
    query<Option>(
      `SELECT id, name FROM employees
       WHERE company_id = ? AND is_active AND id <> ? ORDER BY name`,
      [user.companyId, employeeId ?? 0],
    ),
    structureNames(user),
  ]);
  return { offices, managers, ...names };
}

/** Membaca pilihan dan memastikan isinya milik perusahaan yang sama. */
async function readOption(
  user: CurrentUser,
  table: "offices" | "employees",
  value: unknown,
  message: string,
) {
  if (!value) return null;
  const id = parseId(value);
  if (id === null) throw invalid(message);
  const [found] = await query(
    `SELECT id FROM ${table} WHERE id = ? AND company_id = ?`,
    [id, user.companyId],
  );
  if (!found) throw invalid(message);
  return id;
}

function readUsername(value: unknown) {
  const username = text(value, "Isi username", 150).toLowerCase();
  if (!isUsername(username)) {
    throw invalid(
      "Username hanya boleh huruf, angka, titik, atau strip, tanpa spasi",
    );
  }
  return username;
}

async function readEmployee(user: CurrentUser, form: FormData) {
  const name = text(form.get("name"), "Isi nama lengkap", 150);
  const joinedOn = form.get("joinedOn") || null;
  if (joinedOn !== null && !isDate(joinedOn)) {
    throw invalid("Tanggal bergabung salah");
  }
  return {
    name,
    number: text(form.get("number"), "Isi NIK karyawan", 30),
    position: text(form.get("position"), "Isi jabatan", 100),
    division: text(form.get("division"), "Isi divisi", 100),
    joinedOn,
    officeId: await readOption(
      user,
      "offices",
      form.get("officeId"),
      "Kantor tidak dikenal",
    ),
    managerId: await readOption(
      user,
      "employees",
      form.get("managerId"),
      "Atasan tidak dikenal",
    ),
    canWorkOutside: form.get("canWorkOutside") === "on",
    isHr: form.get("isHr") === "on",
  };
}

export function explainDuplicate(error: unknown): never {
  if (!isDuplicate(error)) throw error;
  throw invalid(
    String((error as Error).message).includes("uq_users_login")
      ? "Username itu sudah dipakai. Tambahkan pembeda, ya."
      : "NIK karyawan itu sudah dipakai",
  );
}

export async function createEmployee(
  user: CurrentUser,
  form: FormData,
): Promise<NewLogin> {
  const input = await readEmployee(user, form);
  const chosen = form.get("loginName");
  const username = chosen ? readUsername(chosen) : null;
  const password = newPassword();
  const passwordHash = await hashPassword(password);
  try {
    return await transaction(async (db) => {
      const { insertId } = await execute(
        `INSERT INTO employees (company_id, office_id, manager_id,
           employee_number, name, position, division, joined_on,
           can_work_outside) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          user.companyId,
          input.officeId,
          input.managerId,
          input.number,
          input.name,
          input.position,
          input.division,
          input.joinedOn,
          input.canWorkOutside,
        ],
        db,
      );
      const loginName =
        username ?? (await freeUsername(db, user.companyId, input.name));
      await execute(
        `INSERT INTO users (company_id, employee_id, login_name, password_hash)
         VALUES (?, ?, ?, ?)`,
        [user.companyId, insertId, loginName, passwordHash],
        db,
      );
      await setHr(user, loginName, input.isHr, db);
      await registerNames(db, user.companyId);
      const [company] = await query<{ code: string }>(
        "SELECT code FROM companies WHERE id = ?",
        [user.companyId],
        db,
      );
      return {
        employeeId: insertId,
        companyCode: company.code,
        name: loginName,
        password,
      };
    });
  } catch (error) {
    explainDuplicate(error);
  }
}

/** Memberi atau mencabut akses web admin untuk satu akun. */
async function setHr(
  user: CurrentUser,
  loginName: string,
  isHr: boolean,
  db: PoolConnection,
) {
  await execute(
    isHr
      ? "INSERT IGNORE INTO admins (company_id, login_name) VALUES (?, ?)"
      : "DELETE FROM admins WHERE company_id = ? AND login_name = ?",
    [user.companyId, loginName],
    db,
  );
}

/** Mengunci karyawan yang boleh diubah HR ini. Akunnya bisa saja belum ada. */
async function lockAccount(user: CurrentUser, id: number, db: PoolConnection) {
  const [account] = await query<{
    userId: number | null;
    loginName: string | null;
    name: string;
    companyCode: string;
  }>(
    `SELECT u.id AS userId, u.login_name AS loginName,
            e.name, c.code AS companyCode
     FROM employees e
     JOIN companies c ON c.id = e.company_id
     LEFT JOIN users u ON u.employee_id = e.id
     WHERE e.id = ? AND e.company_id = ? FOR UPDATE`,
    [id, user.companyId],
    db,
  );
  if (!account) throw notFound();
  return account;
}

export async function updateEmployee(
  user: CurrentUser,
  id: number,
  form: FormData,
) {
  const input = await readEmployee(user, form);
  try {
    await transaction(async (db) => {
      const account = await lockAccount(user, id, db);
      await checkManager(user, id, input.managerId, db);
      if (account.userId === user.userId && !input.isHr) {
        throw invalid("Kamu tidak bisa mencabut akses HR milikmu sendiri");
      }
      await execute(
        `UPDATE employees SET office_id = ?, manager_id = ?,
           employee_number = ?, name = ?, position = ?, division = ?,
           joined_on = ?, can_work_outside = ?
         WHERE id = ?`,
        [
          input.officeId,
          input.managerId,
          input.number,
          input.name,
          input.position,
          input.division,
          input.joinedOn,
          input.canWorkOutside,
          id,
        ],
        db,
      );
      await registerNames(db, user.companyId);
      await leaveOldDepartments(user, db);
      await dropOldHeads(user, [id], db);
      if (account.userId === null || account.loginName === null) return;
      const typed = form.get("loginName");
      // Username lama yang tidak diganti tidak diperiksa lagi.
      const loginName =
        !typed || typed === account.loginName
          ? account.loginName
          : readUsername(typed);
      // Username di tabel admins ikut berubah lewat foreign key.
      await execute(
        "UPDATE users SET login_name = ? WHERE id = ?",
        [loginName, account.userId],
        db,
      );
      await setHr(user, loginName, input.isHr, db);
    });
  } catch (error) {
    explainDuplicate(error);
  }
}

export async function setWorkOutside(
  user: CurrentUser,
  id: number,
  isAllowed: boolean,
) {
  const { affectedRows } = await execute(
    "UPDATE employees SET can_work_outside = ? WHERE id = ? AND company_id = ?",
    [isAllowed, id, user.companyId],
  );
  if (affectedRows === 0) throw notFound();
}

export async function setActive(
  user: CurrentUser,
  id: number,
  isActive: boolean,
) {
  await transaction(async (db) => {
    const { userId } = await lockAccount(user, id, db);
    if (userId === user.userId) {
      throw invalid("Kamu tidak bisa menonaktifkan akunmu sendiri");
    }
    await execute(
      "UPDATE employees SET is_active = ? WHERE id = ?",
      [isActive, id],
      db,
    );
    if (userId === null) return;
    await execute(
      "UPDATE users SET is_active = ? WHERE id = ?",
      [isActive, userId],
      db,
    );
    await execute("DELETE FROM sessions WHERE user_id = ?", [userId], db);
  });
}

/** Mengganti password, membuka kunci, dan mengeluarkan semua perangkat. */
export async function replacePassword(
  userId: number,
  passwordHash: string,
  db: PoolConnection,
) {
  await execute(
    `UPDATE users SET password_hash = ?, password_changed_at = ?,
       failed_attempts = 0, locked_until = NULL WHERE id = ?`,
    [passwordHash, new Date(), userId],
    db,
  );
  await execute("DELETE FROM sessions WHERE user_id = ?", [userId], db);
}

/**
 * Membuat password baru dan mengeluarkan akun itu dari semua perangkat.
 * Karyawan yang belum punya akun langsung dibuatkan.
 */
export async function resetPassword(
  user: CurrentUser,
  id: number,
): Promise<NewLogin> {
  const password = newPassword();
  const passwordHash = await hashPassword(password);
  return transaction(async (db) => {
    const account = await lockAccount(user, id, db);
    const login = {
      employeeId: id,
      companyCode: account.companyCode,
      name:
        account.loginName ??
        (await freeUsername(db, user.companyId, account.name)),
      password,
    };
    if (account.userId === null) {
      await execute(
        `INSERT INTO users (company_id, employee_id, login_name, password_hash)
         VALUES (?, ?, ?, ?)`,
        [user.companyId, id, login.name, passwordHash],
        db,
      );
      return login;
    }
    if (account.userId === user.userId) {
      throw invalid("Ubah password akunmu sendiri lewat aplikasi karyawan");
    }
    await replacePassword(account.userId, passwordHash, db);
    return login;
  }).catch(explainDuplicate);
}
