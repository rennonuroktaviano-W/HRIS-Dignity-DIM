import "server-only";

const PAGE_SIZE = 20;

/** Pola LIKE yang memperlakukan % dan _ sebagai huruf biasa. */
export const searchPattern = (search: string) =>
  `%${search.replace(/[\\%_]/g, "\\$&")}%`;

/** Halaman yang sah beserta potongan LIMIT-nya. */
export function paginate(total: number, input: number) {
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.trunc(input) || 1), pages);
  return {
    page,
    pages,
    limit: `LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
  };
}
