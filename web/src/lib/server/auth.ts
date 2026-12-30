import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { ApiError } from "./api";
import { execute, query } from "./db";
import { LEADING_HEAD, MANAGER_OF_EMPLOYEE } from "./division-head";
import { hashPassword, verifyPassword } from "./password.mjs";
import { PICTURE } from "./pictures";
import { toLocal } from "./time";
import type { ThemeName } from "@/utils/themes";

const APP_SESSION_HOURS = 30 * 24;
/** Komputer kantor sering dipakai bersama, jadi sesi admin lebih pendek. */
export const ADMIN_SESSION_HOURS = 12;
const MAX_ATTEMPTS = 5;
/** PIN pemilik hanya 4 angka, jadi kuncinya lebih lama. */
const LOCK_MINUTES = { users: 15, superadmin: 60 };

export type CurrentUser = {
  userId: number;
  /** Tercatat di tabel admins, jadi boleh masuk ke web admin. */
  isHr: boolean;
  employeeId: number;
  companyId: number;
  officeId: number | null;
  timezone: string;
  workStart: string;
  workEnd: string;
  canWorkOutside: boolean;
  tokenHash: Buffer;
};

export const newToken = () => randomBytes(32).toString("base64url");

export const hashToken = (token: string) =>
  createHash("sha256").update(token).digest();

/** Membuang spasi berlebih dan tanda kutip yang ikut tersalin. */
export const tidy = (value: string) =>
  value.replace(/\s+/g, " ").replace(/^[\s"“”;]+|[\s"“”;]+$/g, "");

/** Tanda hubung dan spasi pada kode boleh terlewat. */
async function findCompany(input: string): Promise<number> {
  const code = tidy(input);
  const [company] = await query<{ id: number }>(
    `SELECT id FROM companies
     WHERE is_active
       AND (code = ? OR REPLACE(REPLACE(code, '-', ''), ' ', '') = ?)
     ORDER BY code = ? DESC, id LIMIT 1`,
    [code, code.replace(/[-\s]/g, ""), code],
  );
  if (!company) {
    throw new ApiError(
      401,
      "wrong_company",
      "Kode perusahaan tidak dikenal. Cek lagi, ya.",
    );
  }
  return company.id;
}

async function passwordMatches(password: string, hash: string) {
  if (await verifyPassword(password, hash)) return true;
  const clean = tidy(password);
  return clean !== password && (await verifyPassword(clean, hash));
}

// Dipakai saat akun tidak ada, supaya lama jawabannya sama.
let dummyHash: Promise<string> | undefined;

export async function login(
  companyCode: string,
  name: string,
  password: string,
  { forAdmin = false } = {},
): Promise<string> {
  const now = new Date();
  const companyId = await findCompany(companyCode);
  const [found] = await query<{
    id: number;
    is_hr: number;
    password_hash: string;
  }>(
    `SELECT u.id, ad.login_name IS NOT NULL AS is_hr, u.password_hash
     FROM users u
     LEFT JOIN admins ad
       ON ad.company_id = u.company_id AND ad.login_name = u.login_name
     JOIN employees e ON e.id = u.employee_id AND e.is_active
     WHERE u.company_id = ? AND u.login_name = ? AND u.is_active`,
    [companyId, tidy(name)],
  );
  const user = await checkPassword("users", found, password, now);
  if (forAdmin && !user.is_hr) {
    throw new ApiError(
      403,
      "not_hr",
      "Akun ini bukan akun HR. Pakai aplikasi karyawan, ya.",
    );
  }

  await recordSuccess("users", user.id, now);
  await execute("DELETE FROM sessions WHERE user_id = ? AND expires_at < ?", [
    user.id,
    now,
  ]);
  const token = newToken();
  await execute(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
    [
      hashToken(token),
      user.id,
      new Date(
        now.getTime() +
          (forAdmin ? ADMIN_SESSION_HOURS : APP_SESSION_HOURS) * 3_600_000,
      ),
    ],
  );
  return token;
}

/** Tabel yang menyimpan password dan jumlah percobaan gagal. */
type AccountTable = keyof typeof LOCK_MINUTES;

/**
 * Akun yang passwordnya benar. Percobaan dihitung sebelum password dicocokkan,
 * supaya banyak tebakan bersamaan tidak bisa mendahului kunci.
 */
export async function checkPassword<
  T extends { id: number; password_hash: string },
>(
  table: AccountTable,
  account: T | undefined,
  password: string,
  now: Date,
): Promise<T> {
  if (account && !(await countAttempt(table, account.id, now))) {
    throw new ApiError(
      429,
      "locked",
      `Terlalu banyak percobaan. Coba lagi dalam ${LOCK_MINUTES[table]} menit.`,
    );
  }
  dummyHash ??= hashPassword(randomBytes(16).toString("hex"));
  const matches = await passwordMatches(
    password,
    account?.password_hash ?? (await dummyHash),
  );
  if (!account || !matches) {
    throw new ApiError(
      401,
      "wrong_login",
      table === "superadmin" ? "PIN salah" : "Username atau password tidak cocok",
    );
  }
  return account;
}

export async function recordSuccess(
  table: AccountTable,
  id: number,
  now: Date,
) {
  await execute(
    `UPDATE ${table} SET failed_attempts = 0, locked_until = NULL,
       last_login_at = ? WHERE id = ?`,
    [now, id],
  );
}

/** Bernilai false kalau akunnya sedang terkunci. */
async function countAttempt(table: AccountTable, id: number, now: Date) {
  // MariaDB menjalankan SET berurutan, jadi locked_until dihitung lebih dulu.
  const result = await execute(
    `UPDATE ${table} SET
       locked_until = IF(failed_attempts + 1 >= ?, ?, NULL),
       failed_attempts = IF(failed_attempts + 1 >= ?, 0, failed_attempts + 1)
     WHERE id = ? AND (locked_until IS NULL OR locked_until <= ?)`,
    [
      MAX_ATTEMPTS,
      new Date(now.getTime() + LOCK_MINUTES[table] * 60_000),
      MAX_ATTEMPTS,
      id,
      now,
    ],
  );
  return result.affectedRows > 0;
}

export async function authenticate(request: Request): Promise<CurrentUser> {
  const token = request.headers
    .get("authorization")
    ?.match(/^Bearer ([\w-]{43})$/)?.[1];
  const user = token ? await findUser(token) : null;
  if (!user) throw sessionEnded();
  return user;
}

/** Pemilik token yang sesinya masih berlaku. */
export const findUser = (token: string) => findUserByHash(hashToken(token));

export async function findUserByHash(
  tokenHash: Buffer,
): Promise<CurrentUser | null> {
  const [row] = await query<{
    user_id: number;
    is_hr: number;
    employee_id: number;
    company_id: number;
    office_id: number | null;
    can_work_outside: number;
    timezone: string;
    work_start: string;
    work_end: string;
  }>(
    `SELECT u.id AS user_id, ad.login_name IS NOT NULL AS is_hr,
            e.id AS employee_id, e.company_id, e.office_id,
            e.can_work_outside, c.timezone, c.work_start, c.work_end
     FROM sessions s
     JOIN users u ON u.id = s.user_id AND u.is_active
     JOIN employees e ON e.id = u.employee_id AND e.is_active
     JOIN companies c ON c.id = e.company_id AND c.is_active
     LEFT JOIN admins ad
       ON ad.company_id = u.company_id AND ad.login_name = u.login_name
     WHERE s.token_hash = ? AND s.expires_at > ?`,
    [tokenHash, new Date()],
  );
  if (!row) return null;
  return {
    userId: row.user_id,
    isHr: Boolean(row.is_hr),
    employeeId: row.employee_id,
    companyId: row.company_id,
    officeId: row.office_id,
    timezone: row.timezone,
    workStart: row.work_start,
    workEnd: row.work_end,
    canWorkOutside: Boolean(row.can_work_outside),
    tokenHash,
  };
}

const sessionEnded = () =>
  new ApiError(401, "session_ended", "Sesi berakhir. Silakan masuk lagi.");

export async function logout(user: CurrentUser) {
  await execute("DELETE FROM sessions WHERE token_hash = ?", [user.tokenHash]);
}

export async function changePassword(
  user: CurrentUser,
  current: string,
  next: string,
) {
  const [row] = await query<{ password_hash: string }>(
    "SELECT password_hash FROM users WHERE id = ?",
    [user.userId],
  );
  if (!(await verifyPassword(current, row.password_hash))) {
    throw new ApiError(422, "wrong_password", "Password sekarang tidak cocok");
  }
  await execute(
    "UPDATE users SET password_hash = ?, password_changed_at = ? WHERE id = ?",
    [await hashPassword(next), new Date(), user.userId],
  );
  // Perangkat lain harus masuk lagi dengan password baru.
  await execute("DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?", [
    user.userId,
    user.tokenHash,
  ]);
}

export async function profile(user: CurrentUser) {
  const [row] = await query<{
    name: string;
    picture: string | null;
    employee_number: string;
    position: string;
    division: string;
    joined_on: string | null;
    code: string;
    theme: ThemeName;
    manager: string | null;
  }>(
    `SELECT e.name, ${PICTURE}, e.employee_number, e.position, e.division,
            e.joined_on,
            c.code, c.theme, COALESCE(${LEADING_HEAD}, m.name) AS manager
     FROM employees e
     JOIN companies c ON c.id = e.company_id
     ${MANAGER_OF_EMPLOYEE}
     WHERE e.id = ?`,
    [user.employeeId],
  );
  return {
    // Dipakai aplikasi agar jamnya mengikuti server, bukan jam HP.
    now: toLocal(new Date(), user.timezone),
    workStart: user.workStart.slice(0, 5),
    workEnd: user.workEnd.slice(0, 5),
    // Warna aplikasi yang dipilih HR.
    theme: row.theme,
    employee: {
      name: row.name,
      picture: row.picture,
      companyCode: row.code,
      employeeNumber: row.employee_number,
      position: row.position,
      division: row.division,
      manager: row.manager,
      joinedOn: row.joined_on,
      canWorkOutside: user.canWorkOutside,
    },
  };
}
