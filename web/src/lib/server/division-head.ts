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
 * Head pengganti `dh` di divisi `dv` milik karyawan `e`, selain dirinya sendiri.
 * Cuti head divisi juga bisa diputuskan penggantinya.
 */
const DEPUTY_OF_EMPLOYEE = `LEFT JOIN divisions dv
    ON dv.company_id = e.company_id AND dv.name = e.division
  LEFT JOIN employees dh
    ON dh.id = dv.deputy_head_id AND dh.id <> e.id AND dh.is_active`;

/**
 * Penyetuju `p` dari pengajuan cuti `r` milik karyawan `e`: head divisinya atau
 * head penggantinya. Kosong kalau HR yang memutuskan, termasuk saat
 * penyetujunya sudah tidak aktif. `approver_id` hanya ada di pengajuan lama.
 */
export const APPROVER_OF_LEAVE = `${HEAD_OF_EMPLOYEE}
  ${DEPUTY_OF_EMPLOYEE}
  LEFT JOIN employees p
    ON p.id = CASE r.send_to WHEN 'head' THEN h.id WHEN 'deputy' THEN dh.id
                             ELSE r.approver_id END
       AND p.is_active`;

export const WAITS_FOR_HR = "p.id IS NULL";

/** Yang bisa memutuskan cuti karyawan ini, dan perannya di divisinya sendiri. */
export async function leaveApprovers(employeeId: number) {
  const [row] = await query<{
    head: string | null;
    headPosition: string | null;
    deputy: string | null;
    deputyPosition: string | null;
    ownRole: "head" | "deputy" | null;
  }>(
    `SELECT h.name AS head, h.position AS headPosition,
            dh.name AS deputy, dh.position AS deputyPosition,
            CASE e.id WHEN dv.head_id THEN 'head'
                      WHEN dv.deputy_head_id THEN 'deputy' END AS ownRole
     FROM employees e ${HEAD_OF_EMPLOYEE} ${DEPUTY_OF_EMPLOYEE}
     WHERE e.id = ?`,
    [employeeId],
  );
  const person = (name: string | null, position: string | null) =>
    name === null ? null : { name, position: position ?? "" };
  return {
    head: person(row.head, row.headPosition),
    deputy: person(row.deputy, row.deputyPosition),
    ownRole: row.ownRole,
  };
}
