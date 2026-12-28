import "server-only";
import {
  REQUIRED_DOCUMENTS,
  type DocumentType,
  type RequiredDocument,
} from "@/types/services";
import type { CurrentUser } from "../auth";
import { query } from "../db";
import { paginate, searchPattern } from "../list";
import { PICTURE } from "../pictures";

const REQUIRED = Object.keys(REQUIRED_DOCUMENTS) as RequiredDocument[];

/** Karyawan aktif dengan dokumen yang belum mereka unggah. */
export async function listCompanyDocuments(
  user: CurrentUser,
  input: { search: string; page: number },
) {
  const pattern = searchPattern(input.search);
  const values = [user.companyId, pattern, pattern];
  const where = `WHERE e.company_id = ? AND e.is_active
       AND (e.name LIKE ? OR e.employee_number LIKE ?)`;
  const [{ total }] = await query<{ total: number }>(
    `SELECT COUNT(*) AS total FROM employees e ${where}`,
    values,
  );
  const { page, pages, limit } = paginate(total, input.page);
  const rows = await query<{
    id: number;
    name: string;
    picture: string | null;
    number: string;
    types: string | null;
  }>(
    `SELECT e.id, e.name, ${PICTURE}, e.employee_number AS number,
            (SELECT GROUP_CONCAT(DISTINCT d.type) FROM employee_documents d
             WHERE d.employee_id = e.id) AS types
     FROM employees e ${where} ORDER BY e.name, e.id ${limit}`,
    values,
  );
  return {
    page,
    pages,
    rows: rows.map(({ types, ...row }) => {
      const filled = types?.split(",") ?? [];
      const missing = REQUIRED.filter((type) => !filled.includes(type));
      return {
        ...row,
        missing: missing.map((type) => REQUIRED_DOCUMENTS[type]),
        percent: Math.round((1 - missing.length / REQUIRED.length) * 100),
      };
    }),
  };
}

export async function findCompanyDocument(user: CurrentUser, id: number) {
  const [row] = await query<{
    name: string;
    type: DocumentType;
    title: string | null;
    path: string;
  }>(
    `SELECT e.name, d.type, d.title, d.file_path AS path
     FROM employee_documents d JOIN employees e ON e.id = d.employee_id
     WHERE d.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  return row ?? null;
}
