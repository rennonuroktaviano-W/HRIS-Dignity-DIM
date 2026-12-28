/** Isi kolom divisi untuk karyawan yang belum masuk divisi mana pun. */
export const NO_DIVISION = "Belum diatur";

/**
 * Memasukkan jabatan dan divisi baru milik karyawan ke daftar perusahaan.
 * @param {import("mysql2/promise").Connection} db
 * @param {number} companyId
 */
export async function registerNames(db, companyId) {
  await db.execute(
    `INSERT INTO divisions (company_id, name)
     SELECT e.company_id, MIN(e.division) FROM employees e
     LEFT JOIN divisions d
       ON d.company_id = e.company_id AND d.name = e.division
     WHERE e.company_id = ? AND e.division <> ? AND d.id IS NULL
     GROUP BY e.company_id, e.division`,
    [companyId, NO_DIVISION],
  );
  await db.execute(
    `INSERT INTO positions (company_id, name)
     SELECT e.company_id, MIN(e.position) FROM employees e
     LEFT JOIN positions p
       ON p.company_id = e.company_id AND p.name = e.position
     WHERE e.company_id = ? AND p.id IS NULL
     GROUP BY e.company_id, e.position`,
    [companyId],
  );
}
