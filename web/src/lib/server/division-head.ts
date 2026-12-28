import "server-only";
import { query } from "./db";

/**
 * Head divisi `h` dari karyawan bernama `e`, selain dirinya sendiri. Dibaca
 * dari struktur saat ini, jadi head baru langsung menerima pengajuannya.
 */
export const HEAD_OF_EMPLOYEE = `LEFT JOIN divisions d
    ON d.company_id = e.company_id AND d.name = e.division
       AND d.head_id <> e.id
  LEFT JOIN employees h ON h.id = d.head_id AND h.is_active`;

/** Pengajuan yang harus diputuskan HR karena tidak ada head yang menerimanya. */
export const WAITS_FOR_HR = "(r.send_to = 'hr' OR h.id IS NULL)";

export async function divisionHead(employeeId: number) {
  const [head] = await query<{ name: string | null; position: string }>(
    `SELECT h.name, h.position FROM employees e ${HEAD_OF_EMPLOYEE}
     WHERE e.id = ?`,
    [employeeId],
  );
  return head?.name ? head : null;
}
