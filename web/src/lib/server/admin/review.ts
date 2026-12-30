import "server-only";
import type { Decision } from "@/types/admin";
import { choice, invalid } from "../api";
import type { CurrentUser } from "../auth";
import { query } from "../db";
import { APPROVER_OF_LEAVE, WAITS_FOR_HR } from "../division-head";

const MAX_NOTE = 500;

/** Keputusan HR, head divisi, atau rekan yang dipilih. Penolakan wajib disertai alasan. */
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
    performance: number;
    facility: number;
  }>(
    `SELECT
       (SELECT COUNT(DISTINCT l.attendance_id) FROM attendance_logs l
        JOIN attendances a ON a.id = l.attendance_id
        JOIN employees e ON e.id = a.employee_id
        WHERE l.review_status = 'pending' AND e.company_id = ?) AS attendance,
       (SELECT COUNT(*) FROM leave_requests r
        JOIN employees e ON e.id = r.employee_id
        ${APPROVER_OF_LEAVE}
        WHERE r.status = 'pending' AND ${WAITS_FOR_HR}
          AND e.company_id = ?) AS \`leave\`,
       (SELECT COUNT(*) FROM resignations r
        JOIN employees e ON e.id = r.employee_id
        WHERE r.status = 'pending' AND e.company_id = ?) AS resign,
       (SELECT COUNT(*) FROM tickets t
        JOIN employees e ON e.id = t.employee_id
        WHERE t.status = 'open' AND e.company_id = ?) AS ticket,
       (SELECT COUNT(*) FROM medical_claims m
        JOIN employees e ON e.id = m.employee_id
        WHERE m.status = 'pending' AND e.company_id = ?) AS medical,
       (SELECT COUNT(*) FROM performance_reports p
        JOIN employees e ON e.id = p.employee_id
        WHERE p.status = 'pending' AND e.company_id = ?) AS performance,
       (SELECT COUNT(*) FROM facility_loans l
        JOIN employees e ON e.id = l.employee_id
        WHERE l.status = 'pending' AND e.company_id = ?) AS facility`,
    Array.from({ length: 7 }, () => user.companyId),
  );
  return counts;
}
