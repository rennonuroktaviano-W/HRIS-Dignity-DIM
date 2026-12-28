import "server-only";
import type { CurrentUser } from "./auth";
import { query } from "./db";
import { fileLink } from "./signed-link";
import { toLocal } from "./time";

/** Slip gaji milik sendiri, dari bulan terbaru. */
export async function listPayslips(user: CurrentUser) {
  const rows = await query<{
    id: number;
    period: string;
    size: number;
    created_at: Date;
  }>(
    `SELECT id, period, file_size AS size, created_at FROM payslips
     WHERE employee_id = ? ORDER BY period DESC LIMIT 60`,
    [user.employeeId],
  );
  return {
    payslips: rows.map(({ created_at, id, ...row }) => ({
      ...row,
      addedAt: toLocal(created_at, user.timezone),
      file: fileLink(user, "payslips", id),
    })),
  };
}

export async function findOwnPayslip(user: CurrentUser, id: number) {
  const [row] = await query<{ period: string; path: string }>(
    `SELECT period, file_path AS path FROM payslips
     WHERE id = ? AND employee_id = ?`,
    [id, user.employeeId],
  );
  return row ?? null;
}
