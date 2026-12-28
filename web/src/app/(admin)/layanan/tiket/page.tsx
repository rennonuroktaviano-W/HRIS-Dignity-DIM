import type { Metadata } from "next";
import { TICKET } from "@/components/services/labels";
import { RequestListPage } from "@/components/services/request-list-page";
import { Tag } from "@/components/ui/tag";
import { readListInput } from "@/lib/server/admin/requests";
import { requireHr } from "@/lib/server/admin/session";
import { listAllTickets } from "@/lib/server/admin/tickets";
import { TICKET_CATEGORIES } from "@/types/services";
import { dateTime } from "@/utils/format";

export const metadata: Metadata = { title: "Tiket HR" };

export default async function TicketsPage({
  searchParams,
}: PageProps<"/layanan/tiket">) {
  const user = await requireHr();
  const result = await listAllTickets(user, readListInput(await searchParams));
  return (
    <RequestListPage
      title="Tiket HR"
      description={
        result.totals.open > 0
          ? `${result.totals.open} tiket perlu dijawab`
          : "Semua tiket sudah dijawab"
      }
      path="/layanan/tiket"
      searchLabel="Cari nama atau judul"
      empty="Belum ada tiket dari karyawan."
      filters={{
        open: "Perlu dijawab",
        answered: "Sudah dijawab",
        closed: "Selesai",
      }}
      headings={["Nama", "Judul", "Terakhir", "Status"]}
      result={result}
      rows={result.rows.map((row) => ({
        ...row,
        cells: [
          <>
            <b className="font-semibold">{row.subject}</b>
            <span className="block text-[13px] text-muted">
              {TICKET_CATEGORIES[row.category]}
            </span>
          </>,
          dateTime(row.updatedAt),
          <Tag key="status" tone={TICKET[row.status].tone}>
            {TICKET[row.status].label}
          </Tag>,
        ],
      }))}
    />
  );
}
