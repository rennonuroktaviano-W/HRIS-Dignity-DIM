import Form from "next/form";
import Link from "next/link";
import type { ReactNode } from "react";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { buttons, panel } from "@/components/ui/styles";

const columns =
  "lg:grid-cols-[1.4fr_1.4fr_1fr_0.9fr] lg:items-center lg:gap-4";

/** Daftar kiriman karyawan dengan saringan, pencarian, dan halaman. */
export function RequestListPage<F extends string>({
  title,
  description,
  path,
  searchLabel,
  empty,
  filters,
  headings,
  result,
  rows,
}: {
  title: string;
  description: string;
  path: string;
  searchLabel: string;
  empty: string;
  filters: Record<F, string>;
  headings: [string, string, string, string];
  result: {
    search: string;
    filter: F | null;
    totals: Record<F | "all", number>;
    page: number;
    pages: number;
  };
  rows: {
    id: number;
    name: string;
    position: string;
    cells: [ReactNode, ReactNode, ReactNode];
  }[];
}) {
  const link = (filter: F | null, page = 1) =>
    `${path}?${new URLSearchParams({
      ...(result.search && { cari: result.search }),
      ...(filter && { status: filter }),
      ...(page > 1 && { halaman: String(page) }),
    })}`;
  const tabs: [F | null, string][] = [
    [null, "Semua"],
    ...(Object.entries(filters) as [F, string][]),
  ];
  return (
    <>
      <PageHeader title={title} description={description} backHref="/layanan" />
      <FilterTabs
        label="Saring status"
        items={tabs.map(([value, label]) => ({
          label,
          count: result.totals[value ?? "all"],
          href: link(value),
          isActive: result.filter === value,
        }))}
      />
      <section className={panel}>
        <Form action={path} className="mb-3 flex gap-2">
          {result.filter && (
            <input type="hidden" name="status" value={result.filter} />
          )}
          <SearchField label={searchLabel} value={result.search} />
          <button type="submit" className={buttons.soft}>
            Cari
          </button>
        </Form>
        {rows.length > 0 ? (
          <>
            <div
              aria-hidden="true"
              className={`hidden h-9 px-4 text-[13px] text-muted lg:grid ${columns}`}
            >
              {headings.map((heading) => (
                <span key={heading}>{heading}</span>
              ))}
            </div>
            <ul>
              {rows.map((row) => (
                <li key={row.id} className="group">
                  <Link
                    href={`${path}/${row.id}`}
                    className={`grid min-h-17 gap-1 rounded-2xl px-4 py-3 text-[15px] leading-[21px] transition group-odd:bg-row hover:bg-segment ${columns}`}
                  >
                    <span className="min-w-0">
                      <b className="block font-bold wrap-break-word">
                        {row.name}
                      </b>
                      <span className="block text-[13px] text-muted">
                        {row.position}
                      </span>
                    </span>
                    {row.cells.map((cell, index) => (
                      <span key={index} className="min-w-0 wrap-break-word">
                        {cell}
                      </span>
                    ))}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="px-4 py-10 text-center text-muted">
            {result.search || result.filter
              ? "Tidak ada data yang cocok."
              : empty}
          </p>
        )}
        <Pagination
          page={result.page}
          pages={result.pages}
          summary={`Halaman ${result.page} dari ${result.pages}`}
          href={(page) => link(result.filter, page)}
        />
      </section>
    </>
  );
}
