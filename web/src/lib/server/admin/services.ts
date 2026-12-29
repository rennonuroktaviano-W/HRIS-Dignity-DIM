import "server-only";
import {
  MEDICAL_TYPES,
  REQUIRED_DOCUMENTS,
  type MedicalType,
} from "@/types/services";
import type { ServiceKey } from "@/utils/services";
import type { CurrentUser } from "../auth";
import { query } from "../db";
import { PICTURE } from "../pictures";
import { localDate, toLocal } from "../time";
import { pendingCounts } from "./review";

const MAX_WAITING = 8;

/** Angka utama setiap layanan dan kiriman yang menunggu jawaban HR. */
export async function servicesOverview(user: CurrentUser) {
  const today = localDate(new Date(), user.timezone);
  const documentTypes = Object.keys(REQUIRED_DOCUMENTS);
  const [pending, [counts], waiting] = await Promise.all([
    pendingCounts(user),
    query<{
      employees: number;
      payslips: number;
      documents: number;
      plans: number;
    }>(
      `SELECT
         (SELECT COUNT(*) FROM employees WHERE company_id = ? AND is_active)
           AS employees,
         (SELECT COUNT(p.published_at) FROM payrolls p
          JOIN employees e ON e.id = p.employee_id AND e.is_active
          WHERE e.company_id = ? AND p.period = ?) AS payslips,
         (SELECT COUNT(*) FROM employees e
          WHERE e.company_id = ? AND e.is_active
            AND (SELECT COUNT(DISTINCT d.type) FROM employee_documents d
                 WHERE d.employee_id = e.id
                   AND d.type IN (${documentTypes.map(() => "?").join(", ")}))
                = ?) AS documents,
         (SELECT COUNT(*) FROM plans p JOIN employees e ON e.id = p.employee_id
          WHERE e.company_id = ? AND p.plan_on = ?) AS plans`,
      [
        user.companyId,
        user.companyId,
        today.slice(0, 7),
        user.companyId,
        ...documentTypes,
        documentTypes.length,
        user.companyId,
        today,
      ],
    ),
    listWaiting(user),
  ]);
  return { today, pending, counts, waiting };
}

export type WaitingItem = {
  service: Extract<ServiceKey, "ticket" | "medical" | "performance">;
  id: number;
  name: string;
  picture: string | null;
  title: string;
  sentAt: string;
  href: string;
};

/** Tiket, klaim, dan hasil kerja yang belum dijawab, dari yang paling lama. */
async function listWaiting(user: CurrentUser): Promise<WaitingItem[]> {
  const rows = await query<{
    service: WaitingItem["service"];
    id: number;
    employeeId: number;
    period: string | null;
    name: string;
    picture: string | null;
    title: string;
    sent_at: Date;
  }>(
    `SELECT w.service, w.id, w.employeeId, w.period, e.name, ${PICTURE},
            w.title, w.sent_at
     FROM (
       SELECT 'ticket' AS service, id, employee_id AS employeeId,
              NULL AS period, subject AS title, updated_at AS sent_at
       FROM tickets WHERE status = 'open'
       UNION ALL
       SELECT 'medical', id, employee_id, NULL, type, created_at
       FROM medical_claims WHERE status = 'pending'
       UNION ALL
       SELECT 'performance', id, employee_id, period, title, created_at
       FROM performance_reports WHERE status = 'pending'
     ) w
     JOIN employees e ON e.id = w.employeeId
     WHERE e.company_id = ?
     ORDER BY w.sent_at, w.id LIMIT ${MAX_WAITING}`,
    [user.companyId],
  );
  return rows.map(({ service, id, employeeId, period, sent_at, ...row }) => ({
    ...row,
    service,
    id,
    title:
      service === "medical"
        ? `Klaim ${MEDICAL_TYPES[row.title as MedicalType].toLowerCase()}`
        : row.title,
    sentAt: toLocal(sent_at, user.timezone),
    href: {
      ticket: `/layanan/tiket/${id}`,
      medical: `/layanan/medical/${id}`,
      performance: `/layanan/kinerja/${employeeId}?bulan=${period}`,
    }[service],
  }));
}
