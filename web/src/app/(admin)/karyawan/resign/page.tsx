import type { Metadata } from "next";
import Form from "next/form";
import { ResignList } from "@/components/resign/resign-list";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { buttons, panel } from "@/components/ui/styles";
import { listResign, type ResignFilter } from "@/lib/server/admin/resign";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Resign" };

const FILTERS: { value: ResignFilter | null; label: string }[] = [
  { value: null, label: "Semua" },
  { value: "pending", label: "Menunggu" },
  { value: "approved", label: "Disetujui" },
  { value: "left", label: "Sudah keluar" },
  { value: "rejected", label: "Ditolak" },
];

export default async function ResignPage({
  searchParams,
}: PageProps<"/karyawan/resign">) {
  const user = await requireHr();
  const { cari, status, halaman } = await searchParams;
  const search = typeof cari === "string" ? cari.trim().slice(0, 100) : "";
  const result = await listResign(user, {
    search,
    filter: status,
    page: Number(halaman),
  });
  const link = (filter: ResignFilter | null, page = 1) =>
    `/karyawan/resign?${new URLSearchParams({
      ...(search && { cari: search }),
      ...(filter && { status: filter }),
      ...(page > 1 && { halaman: String(page) }),
    })}`;

  return (
    <>
      <PageHeader
        title="Resign"
        description={
          result.totals.pending > 0
            ? `${result.totals.pending} pengajuan menunggu keputusan`
            : "Tidak ada yang menunggu keputusan"
        }
        backHref="/karyawan"
      />
      <FilterTabs
        label="Saring status"
        items={FILTERS.map(({ value, label }) => ({
          label,
          count: result.totals[value ?? "all"],
          href: link(value),
          isActive: result.filter === value,
        }))}
      />
      <section className={panel}>
        <Form action="/karyawan/resign" className="mb-3 flex gap-2">
          {result.filter && (
            <input type="hidden" name="status" value={result.filter} />
          )}
          <SearchField label="Cari nama" value={search} />
          <button type="submit" className={buttons.soft}>
            Cari
          </button>
        </Form>
        {result.rows.length > 0 ? (
          <ResignList rows={result.rows} />
        ) : (
          <p className="px-4 py-10 text-center text-muted">
            {search || result.filter
              ? "Tidak ada pengajuan yang cocok."
              : "Belum ada pengajuan resign."}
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
