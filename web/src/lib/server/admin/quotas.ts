import "server-only";
import { ApiError, invalid } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query } from "../db";
import { DEFAULT_QUOTA } from "../leave";
import { PICTURE } from "../pictures";
import { localDate } from "../time";

const PAGE_SIZE = 20;
const MAX_DAYS = 60;

/** Tahun yang bisa diatur. Karyawan juga hanya bisa cuti di dua tahun ini. */
export function quotaYears(user: CurrentUser): [number, number] {
  const year = Number(localDate(new Date(), user.timezone).slice(0, 4));
  return [year, year + 1];
}

export async function listQuotas(
  user: CurrentUser,
  filter: { search: string; year: number; page: number },
) {
  const pattern = `%${filter.search.replace(/[\\%_]/g, "\\$&")}%`;
  const [counts] = await query<{ active: number; total: number }>(
    `SELECT COUNT(*) AS active, COALESCE(SUM(name LIKE ?), 0) AS total
     FROM employees WHERE company_id = ? AND is_active`,
    [pattern, user.companyId],
  );
  const total = Number(counts.total);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.trunc(filter.page) || 1), pages);
  const rows = await query<{
    id: number;
    name: string;
    picture: string | null;
    position: string;
    quota: number | null;
    used: number;
    pending: number;
  }>(
    `SELECT e.id, e.name, ${PICTURE}, e.position, q.days AS quota,
            COALESCE(SUM(IF(r.status = 'approved', r.days, 0)), 0) AS used,
            COALESCE(SUM(IF(r.status = 'pending', r.days, 0)), 0) AS pending
     FROM employees e
     LEFT JOIN leave_quotas q ON q.employee_id = e.id AND q.year = ?
     LEFT JOIN leave_requests r ON r.employee_id = e.id
       AND r.type = 'annual' AND YEAR(r.start_on) = ?
     WHERE e.company_id = ? AND e.is_active AND e.name LIKE ?
     GROUP BY e.id, e.name, e.picture, e.position, q.days
     ORDER BY e.name, e.id
     LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
    [filter.year, filter.year, user.companyId, pattern],
  );
  return {
    active: counts.active,
    page,
    pages,
    rows: rows.map((row) => ({
      ...row,
      quota: row.quota ?? DEFAULT_QUOTA,
      isDefault: row.quota === null,
      used: Number(row.used),
      pending: Number(row.pending),
    })),
  };
}

function checkQuota(user: CurrentUser, year: number, days: number) {
  if (!quotaYears(user).includes(year)) throw invalid("Tahun tidak dikenal");
  if (!Number.isInteger(days) || days < 0 || days > MAX_DAYS) {
    throw invalid(`Isi jatah 0 sampai ${MAX_DAYS} hari`);
  }
}

export async function saveQuota(
  user: CurrentUser,
  id: number,
  year: number,
  days: number,
) {
  checkQuota(user, year, days);
  const [employee] = await query(
    "SELECT id FROM employees WHERE id = ? AND company_id = ? AND is_active",
    [id, user.companyId],
  );
  if (!employee) {
    throw new ApiError(404, "not_found", "Karyawan tidak ditemukan.");
  }
  await execute(
    `INSERT INTO leave_quotas (employee_id, year, days) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE days = VALUES(days)`,
    [id, year, days],
  );
}

/** Menyamakan jatah semua karyawan aktif, termasuk yang sudah diatur. */
export async function saveAllQuotas(
  user: CurrentUser,
  year: number,
  days: number,
) {
  checkQuota(user, year, days);
  await execute(
    `INSERT INTO leave_quotas (employee_id, year, days)
     SELECT id, ?, ? FROM employees WHERE company_id = ? AND is_active
     ON DUPLICATE KEY UPDATE days = VALUES(days)`,
    [year, days, user.companyId],
  );
}
