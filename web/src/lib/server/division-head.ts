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

/** Seperti di atas, ditambah jabatan `ps` dan atasan `m` yang dipilih HR. */
export const MANAGER_OF_EMPLOYEE = `${HEAD_OF_EMPLOYEE}
  LEFT JOIN positions ps ON ps.company_id = e.company_id AND ps.name = e.position
  LEFT JOIN employees m ON m.id = e.manager_id`;

/** Head yang menjadi atasan. BOD berada di atas divisi, jadi tidak punya head. */
export const LEADING_HEAD = "IF(ps.board_level IS NULL, h.name, NULL)";

/**
 * Penyetuju `p` dari pengajuan cuti `r` milik karyawan `e`: head divisinya atau
 * rekan yang ia pilih. Kosong kalau HR yang memutuskan, termasuk saat
 * penyetujunya sudah tidak aktif.
 */
export const APPROVER_OF_LEAVE = `${HEAD_OF_EMPLOYEE}
  LEFT JOIN employees p
    ON p.id = IF(r.send_to = 'head', h.id, r.approver_id) AND p.is_active`;

export const WAITS_FOR_HR = "p.id IS NULL";

export async function divisionHead(employeeId: number) {
  const [head] = await query<{ name: string | null; position: string }>(
    `SELECT h.name, h.position FROM employees e ${HEAD_OF_EMPLOYEE}
     WHERE e.id = ?`,
    [employeeId],
  );
  return head?.name ? head : null;
}
