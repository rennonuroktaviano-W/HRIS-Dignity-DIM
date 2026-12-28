import Form from "next/form";
import type { ReactNode } from "react";
import Link from "@/components/ui/link";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { ServiceTabs } from "./service-tabs";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { buttons, list } from "@/components/ui/styles";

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
    picture: string | null;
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
      <PageHeader title={title} description={description} />
      <ServiceTabs />
      <FilterTabs
        label="Saring status"
        items={tabs.map(([value, label]) => ({
          label,
          count: result.totals[value ?? "all"],
          href: link(value),
          isActive: result.filter === value,
        }))}
      />
      <section>
        <Form action={path} className="mb-4 flex gap-2">
          {result.filter && (
            <input type="hidden" name="status" value={result.filter} />
          )}
          <SearchField label={searchLabel} value={result.search} />
          <button type="submit" className={buttons.soft}>
            Cari
          </button>
        </Form>
        {rows.length > 0 ? (
          <div className={list.frame}>
            <div
              aria-hidden="true"
              className={`${list.head} ${columns}`}
            >
              {headings.map((heading) => (
                <span key={heading}>{heading}</span>
              ))}
            </div>
            <ul className={list.body}>
              {rows.map((row) => (
                <li key={row.id}>
                  <Link
                    href={`${path}/${row.id}`}
                    className={`grid gap-1 ${list.row} ${columns}`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <PersonAvatar name={row.name} picture={row.picture} />
                      <span className="min-w-0">
                        <b className="block font-bold wrap-break-word">{row.name}</b>
                        <span className="block text-[13px] text-muted">
                          {row.position}
                        </span>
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
          </div>
        ) : (
          <p className={list.empty}>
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
