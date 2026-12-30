import Form from "next/form";
import type { ReactNode } from "react";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { Icon } from "@/components/ui/icon";
import { Pagination } from "@/components/ui/pagination";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { SearchField } from "@/components/ui/search-field";
import { buttons, list } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import type { LoanRow } from "@/lib/server/admin/facilities";
import { daysBetween, facilityIcon, LOAN } from "@/utils/facility";
import { shortDate } from "@/utils/format";

const columns =
  "xl:grid-cols-[1.1fr_1.4fr_0.8fr_0.7fr_1.5fr] xl:items-center xl:gap-4";

/** Daftar peminjaman dengan saringan, pencarian, dan halaman. */
export function LoanList<F extends string>({
  path,
  filters,
  empty,
  today,
  result,
  lastHeading,
  rows,
}: {
  path: string;
  filters: Record<F, string>;
  empty: string;
  today: string;
  result: {
    search: string;
    filter: F | null;
    totals: Record<F | "all", number>;
    page: number;
    pages: number;
  };
  /** Judul kolom terakhir, isinya berbeda di setiap halaman. */
  lastHeading: string;
  rows: { loan: LoanRow; last: ReactNode }[];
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
          <SearchField label="Cari nama atau barang" value={result.search} />
          <button type="submit" className={buttons.soft}>
            Cari
          </button>
        </Form>
        {rows.length > 0 ? (
          <div className={list.frame}>
            <div aria-hidden="true" className={`${list.head} max-xl:hidden! ${columns}`}>
              {[
                "Karyawan",
                "Barang dan keperluan",
                "Tanggal pinjam",
                "Status",
                lastHeading,
              ].map((heading) => (
                <span key={heading}>{heading}</span>
              ))}
            </div>
            <ul className={list.body}>
              {rows.map(({ loan, last }) => (
                <li
                  key={loan.id}
                  className={`grid gap-3 px-5 py-4 text-[15px] leading-[21px] xl:py-3 ${columns}`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <PersonAvatar name={loan.name} picture={loan.picture} />
                    <span className="min-w-0">
                      <b className="block wrap-break-word">{loan.name}</b>
                      <span className="block text-[13px] text-muted">
                        {loan.position}
                      </span>
                    </span>
                  </span>
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-tint text-deep">
                      <Icon name={facilityIcon(loan.itemName, loan.category)} />
                    </span>
                    <span className="min-w-0 wrap-break-word">
                      <b className="block">{loan.itemName}</b>
                      <span className="block text-[13px] text-muted">
                        {loan.quantity} unit, {loan.purpose}
                      </span>
                      {loan.units && (
                        <span className="block text-[13px] font-semibold">
                          {loan.units}
                        </span>
                      )}
                    </span>
                  </span>
                  <span>
                    <b className="font-semibold">{shortDate(loan.borrowOn)}</b>
                    <span
                      className={`block text-[13px] ${loan.isLate ? "font-semibold text-danger" : "text-muted"}`}
                    >
                      {loan.isLate
                        ? `Lewat ${daysBetween(loan.returnOn, today)} hari`
                        : loan.returnOn === loan.borrowOn
                          ? "Kembali hari itu juga"
                          : `Kembali ${shortDate(loan.returnOn)}`}
                    </span>
                  </span>
                  <span>
                    <Tag tone={LOAN[loan.isLate ? "late" : loan.status].tone}>
                      {LOAN[loan.isLate ? "late" : loan.status].label}
                    </Tag>
                  </span>
                  <div className="min-w-0 wrap-break-word">{last}</div>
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
