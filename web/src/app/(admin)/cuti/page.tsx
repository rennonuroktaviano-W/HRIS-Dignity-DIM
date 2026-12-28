import type { Metadata } from "next";
import Form from "next/form";
import { LeaveList } from "@/components/leave/leave-list";
import { LeaveTabs } from "@/components/leave/leave-tabs";
import { REVIEW } from "@/components/reviews/labels";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { buttons, panel } from "@/components/ui/styles";
import { listLeave } from "@/lib/server/admin/leave";
import { requireHr } from "@/lib/server/admin/session";
import type { ReviewStatus } from "@/types/admin";

export const metadata: Metadata = { title: "Cuti dan izin" };

export default async function LeavePage({ searchParams }: PageProps<"/cuti">) {
  const user = await requireHr();
  const { cari, status, halaman } = await searchParams;
  const search = typeof cari === "string" ? cari.trim().slice(0, 100) : "";
  const result = await listLeave(user, {
    search,
    status,
    page: Number(halaman),
  });
  const link = (filter: ReviewStatus | null, page = 1) =>
    `/cuti?${new URLSearchParams({
      ...(search && { cari: search }),
      ...(filter && { status: filter }),
      ...(page > 1 && { halaman: String(page) }),
    })}`;
  const filters: (ReviewStatus | null)[] = [
    null,
    "pending",
    "approved",
    "rejected",
  ];

  return (
    <>
      <PageHeader
        title="Cuti dan izin"
        description={
          result.counts.pending > 0
            ? `${result.counts.pending} pengajuan menunggu keputusan`
            : "Tidak ada yang menunggu keputusan"
        }
      />
      <LeaveTabs />
      <FilterTabs
        label="Saring status"
        items={filters.map((filter) => ({
          label: filter ? REVIEW[filter].label : "Semua",
          count: filter ? result.counts[filter] : result.all,
          href: link(filter),
          isActive: result.status === filter,
        }))}
      />
      <section className={panel}>
        <Form action="/cuti" className="mb-3 flex gap-2">
          {result.status && (
            <input type="hidden" name="status" value={result.status} />
          )}
          <SearchField label="Cari nama" value={search} />
          <button type="submit" className={buttons.soft}>
            Cari
          </button>
        </Form>
        {result.rows.length > 0 ? (
          <LeaveList rows={result.rows} />
        ) : (
          <p className="px-4 py-10 text-center text-muted">
            {search || result.status
              ? "Tidak ada pengajuan yang cocok."
              : "Belum ada pengajuan cuti atau izin."}
          </p>
        )}
        <Pagination
          page={result.page}
          pages={result.pages}
          summary={`Halaman ${result.page} dari ${result.pages}`}
          href={(page) => link(result.status, page)}
        />
      </section>
    </>
  );
}
