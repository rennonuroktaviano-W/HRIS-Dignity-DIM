import "server-only";
import type { Decision } from "@/types/admin";
import { choice, invalid } from "../api";
import type { CurrentUser } from "../auth";
import { query } from "../db";

const MAX_NOTE = 500;

/** Keputusan HR. Penolakan wajib disertai alasan. */
export function readDecision(value: unknown, note: unknown) {
  const decision = choice<Decision>(
    value,
    ["approved", "rejected"],
    "Keputusan tidak dikenal",
  );
  const clean = typeof note === "string" ? note.trim() : "";
  if (clean.length > MAX_NOTE) {
    throw invalid(`Catatan paling panjang ${MAX_NOTE} huruf.`);
  }
  if (decision === "rejected" && !clean) throw invalid("Tulis alasan penolakan");
  return { decision, note: clean || null };
}

/** Jumlah yang menunggu keputusan HR, untuk menu. */
export async function pendingCounts(user: CurrentUser) {
  const [counts] = await query<{
    attendance: number;
    leave: number;
    resign: number;
    ticket: number;
    medical: number;
  }>(
    `SELECT
       (SELECT COUNT(DISTINCT l.attendance_id) FROM attendance_logs l
        JOIN attendances a ON a.id = l.attendance_id
        JOIN employees e ON e.id = a.employee_id
        WHERE l.review_status = 'pending' AND e.company_id = ?) AS attendance,
       (SELECT COUNT(*) FROM leave_requests r
        JOIN employees e ON e.id = r.employee_id
        WHERE r.status = 'pending' AND e.company_id = ?) AS \`leave\`,
       (SELECT COUNT(*) FROM resignations r
        JOIN employees e ON e.id = r.employee_id
        WHERE r.status = 'pending' AND e.company_id = ?) AS resign,
       (SELECT COUNT(*) FROM tickets t
        JOIN employees e ON e.id = t.employee_id
        WHERE t.status = 'open' AND e.company_id = ?) AS ticket,
       (SELECT COUNT(*) FROM medical_claims m
        JOIN employees e ON e.id = m.employee_id
        WHERE m.status = 'pending' AND e.company_id = ?) AS medical`,
    Array.from({ length: 5 }, () => user.companyId),
  );
  return counts;
}
