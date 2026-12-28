import "server-only";
import type { CurrentUser } from "./auth";
import { query } from "./db";
import { toLocal } from "./time";

export async function listRegulations(user: CurrentUser) {
  const rows = await query<{
    id: number;
    title: string;
    size: number;
    created_at: Date;
  }>(
    `SELECT id, title, file_size AS size, created_at
     FROM company_regulations WHERE company_id = ? ORDER BY title`,
    [user.companyId],
  );
  return rows.map(({ created_at, ...row }) => ({
    ...row,
    addedAt: toLocal(created_at, user.timezone),
  }));
}

export async function findRegulation(user: CurrentUser, id: number) {
  const [row] = await query<{ title: string; path: string }>(
    `SELECT title, file_path AS path FROM company_regulations
     WHERE id = ? AND company_id = ?`,
    [id, user.companyId],
  );
  return row ?? null;
}
