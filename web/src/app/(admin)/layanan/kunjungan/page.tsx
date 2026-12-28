import type { Metadata } from "next";
import { visitLabel } from "@/components/services/labels";
import { RequestListPage } from "@/components/services/request-list-page";
import { Tag } from "@/components/ui/tag";
import { readListInput } from "@/lib/server/admin/requests";
import { requireHr } from "@/lib/server/admin/session";
import { listAllVisits } from "@/lib/server/admin/visits";
import { longDate } from "@/utils/format";

export const metadata: Metadata = { title: "Route plan" };

export default async function VisitsPage({
  searchParams,
}: PageProps<"/layanan/kunjungan">) {
  const user = await requireHr();
  const result = await listAllVisits(user, readListInput(await searchParams));
  return (
    <RequestListPage
      title="Route plan"
      description={
        result.totals.late > 0
          ? `${result.totals.late} kunjungan belum dilaporkan`
          : "Rencana dan hasil kunjungan ke nasabah"
      }
      path="/layanan/kunjungan"
      searchLabel="Cari nama atau nasabah"
      empty="Belum ada rencana kunjungan."
      filters={{
        planned: "Direncanakan",
        late: "Belum dilaporkan",
        done: "Selesai",
        cancelled: "Batal",
      }}
      headings={["Nama", "Nasabah", "Tanggal", "Status"]}
      result={result}
      rows={result.rows.map((row) => {
        const { label, tone } = visitLabel(row);
        return {
          ...row,
          cells: [
            row.client,
            longDate(row.date),
            <Tag key="status" tone={tone}>
              {label}
            </Tag>,
          ],
        };
      })}
    />
  );
}
