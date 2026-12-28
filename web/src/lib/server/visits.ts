import "server-only";
import type { VisitStatus } from "@/types/services";
import { ApiError, invalid } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query } from "./db";
import { addDays, isDate, localDate, toLocal } from "./time";

const MAX_DAYS_AHEAD = 90;

/** Rencana milik sendiri, yang belum dilaporkan lebih dulu. */
export async function listVisits(user: CurrentUser) {
  const rows = await query<{
    id: number;
    date: string;
    client: string;
    address: string;
    purpose: string;
    status: VisitStatus;
    result: string | null;
    reported_at: Date | null;
  }>(
    `SELECT id, visit_on AS date, client_name AS client, address, purpose,
            status, result, reported_at
     FROM visits WHERE employee_id = ?
     ORDER BY status = 'planned' DESC,
              IF(status = 'planned', visit_on, NULL), visit_on DESC, id DESC
     LIMIT 100`,
    [user.employeeId],
  );
  return {
    visits: rows.map(({ reported_at, ...row }) => ({
      ...row,
      reportedAt: reported_at && toLocal(reported_at, user.timezone),
    })),
  };
}

export async function planVisit(
  user: CurrentUser,
  input: { date: unknown; client: string; address: string; purpose: string },
) {
  const today = localDate(new Date(), user.timezone);
  const { date } = input;
  if (!isDate(date)) throw invalid("Pilih tanggal kunjungan");
  if (date < today) throw invalid("Tanggal kunjungan sudah lewat");
  if (date > addDays(today, MAX_DAYS_AHEAD)) {
    throw invalid(`Rencana paling jauh ${MAX_DAYS_AHEAD} hari ke depan`);
  }
  await execute(
    `INSERT INTO visits (employee_id, visit_on, client_name, address, purpose)
     VALUES (?, ?, ?, ?, ?)`,
    [user.employeeId, date, input.client, input.address, input.purpose],
  );
  return listVisits(user);
}

/** Melaporkan hasil kunjungan, atau alasan kalau batal. */
export async function reportVisit(
  user: CurrentUser,
  id: number,
  input: { status: Exclude<VisitStatus, "planned">; result: string },
) {
  const now = new Date();
  const [visit] = await query<{ date: string; status: VisitStatus }>(
    "SELECT visit_on AS date, status FROM visits WHERE id = ? AND employee_id = ?",
    [id, user.employeeId],
  );
  if (!visit) {
    throw new ApiError(404, "not_found", "Rencana kunjungan tidak ditemukan.");
  }
  if (input.status === "done" && visit.date > localDate(now, user.timezone)) {
    throw invalid("Kunjungan ini belum sampai tanggalnya");
  }
  const { affectedRows } = await execute(
    `UPDATE visits SET status = ?, result = ?, reported_at = ?
     WHERE id = ? AND status = 'planned'`,
    [input.status, input.result, now, id],
  );
  if (affectedRows === 0) {
    throw new ApiError(409, "reported", "Kunjungan ini sudah dilaporkan");
  }
  return listVisits(user);
}
