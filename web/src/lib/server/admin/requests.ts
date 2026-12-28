import "server-only";
import type { CurrentUser } from "../auth";
import { query } from "../db";
import { paginate, searchPattern } from "../list";
import { PICTURE } from "../pictures";

export type ListInput = { search: string; filter: unknown; page: number };

type SearchParams = Record<string, string | string[] | undefined>;

/** Pencarian, saringan, dan halaman dari alamat. */
export function readListInput(params: SearchParams): ListInput {
  const { cari, status, halaman } = params;
  return {
    search: typeof cari === "string" ? cari.trim().slice(0, 100) : "",
    filter: status,
    page: Number(halaman),
  };
}

/**
 * Data yang dikirim karyawan, dengan jumlah tiap saringan. Tabelnya bernama
 * `r` dan karyawannya `e`. Semua potongan SQL ditulis di kode, bukan masukan.
 */
export async function listRequests<F extends string, Row>(
  user: CurrentUser,
  input: ListInput,
  source: {
    table: string;
    filters: Record<F, string>;
    columns: string;
    order: string;
    /** Kolom lain yang ikut dicari selain nama karyawan. */
    searchColumns?: string[];
  },
) {
  const pattern = searchPattern(input.search);
  const searched = ["e.name", ...(source.searchColumns ?? [])];
  const from = `FROM ${source.table} r JOIN employees e ON e.id = r.employee_id
     WHERE e.company_id = ?
       AND (${searched.map((column) => `${column} LIKE ?`).join(" OR ")})`;
  const values = [user.companyId, ...searched.map(() => pattern)];
  const names = Object.keys(source.filters) as F[];
  const [totals] = await query<Record<F | "all", number>>(
    `SELECT COUNT(*) AS \`all\`, ${names
      .map((name) => `COUNT(IF(${source.filters[name]}, 1, NULL)) AS \`${name}\``)
      .join(", ")} ${from}`,
    values,
  );
  const filter = names.find((name) => name === input.filter) ?? null;
  const { page, pages, limit } = paginate(totals[filter ?? "all"], input.page);
  const rows = await query<Row & { picture: string | null }>(
    `SELECT r.id, e.name, ${PICTURE}, e.position, ${source.columns} ${from}
       ${filter ? `AND (${source.filters[filter]})` : ""}
     ORDER BY ${source.order} ${limit}`,
    values,
  );
  return { search: input.search, filter, totals, page, pages, rows };
}
