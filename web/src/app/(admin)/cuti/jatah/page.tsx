import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { LeaveTabs } from "@/components/leave/leave-tabs";
import { QuotaAllForm } from "@/components/leave/quota-all-form";
import { quotaColumns } from "@/components/leave/quota-columns";
import { QuotaRow } from "@/components/leave/quota-row";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { buttons, panel } from "@/components/ui/styles";
import { listQuotas, quotaYears } from "@/lib/server/admin/quotas";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Jatah cuti" };

export default async function QuotaPage({
  searchParams,
}: PageProps<"/cuti/jatah">) {
  const user = await requireHr();
  const { cari, tahun, halaman } = await searchParams;
  const search = typeof cari === "string" ? cari.trim().slice(0, 100) : "";
  const years = quotaYears(user);
  const year = years.find((value) => String(value) === tahun) ?? years[0];
  const result = await listQuotas(user, {
    search,
    year,
    page: Number(halaman),
  });
  const link = (target: number, page = 1) =>
    `/cuti/jatah?${new URLSearchParams({
      tahun: String(target),
      ...(search && { cari: search }),
      ...(page > 1 && { halaman: String(page) }),
    })}`;

  return (
    <>
      <PageHeader
        title="Jatah cuti"
        description="Hanya cuti yang mengurangi jatah. Izin dan sakit tidak."
      />
      <LeaveTabs />
      <QuotaAllForm key={year} year={year} employees={result.active} />
      <section className={panel}>
        <div className="mb-3 flex flex-wrap gap-3">
          <nav aria-label="Tahun jatah" className="flex gap-2">
            {years.map((value) => (
              <Link
                key={value}
                href={link(value)}
                aria-current={value === year ? "true" : undefined}
                className={`inline-flex h-12 items-center rounded-2xl px-4 text-[15px] font-semibold transition ${
                  value === year
                    ? "bg-brand-navy text-white"
                    : "bg-field hover:bg-pale"
                }`}
              >
                {value}
              </Link>
            ))}
          </nav>
          <Form
            action="/cuti/jatah"
            className="flex min-w-60 flex-1 gap-2"
          >
            <input type="hidden" name="tahun" value={year} />
            <SearchField label="Cari nama" value={search} />
            <button type="submit" className={buttons.soft}>
              Cari
            </button>
          </Form>
        </div>
        {result.rows.length > 0 ? (
          <>
            <div
              aria-hidden="true"
              className={`hidden h-9 px-4 text-[13px] text-muted lg:grid ${quotaColumns}`}
            >
              <span>Nama</span>
              <span>Terpakai</span>
              <span>Menunggu</span>
              <span>Sisa</span>
              <span>Jatah {year}</span>
            </div>
            <ul>
              {result.rows.map((row) => (
                <QuotaRow key={`${year}-${row.id}`} row={row} year={year} />
              ))}
            </ul>
          </>
        ) : (
          <p className="px-4 py-10 text-center text-muted">
            {search
              ? "Tidak ada karyawan yang cocok."
              : "Belum ada karyawan aktif."}
          </p>
        )}
        <Pagination
          page={result.page}
          pages={result.pages}
          summary={`Halaman ${result.page} dari ${result.pages}`}
          href={(page) => link(year, page)}
        />
      </section>
    </>
  );
}
