import type { Metadata } from "next";
import { REVIEW } from "@/components/reviews/labels";
import { RequestListPage } from "@/components/services/request-list-page";
import { Tag } from "@/components/ui/tag";
import { listAllClaims } from "@/lib/server/admin/medical";
import { readListInput } from "@/lib/server/admin/requests";
import { requireHr } from "@/lib/server/admin/session";
import { MEDICAL_TYPES } from "@/types/services";
import { longDate, rupiah } from "@/utils/format";

export const metadata: Metadata = { title: "Medical" };

export default async function ClaimsPage({
  searchParams,
}: PageProps<"/layanan/medical">) {
  const user = await requireHr();
  const result = await listAllClaims(user, readListInput(await searchParams));
  return (
    <RequestListPage
      title="Medical"
      description={
        result.totals.pending > 0
          ? `${result.totals.pending} klaim menunggu keputusan`
          : "Tidak ada klaim yang menunggu keputusan"
      }
      path="/layanan/medical"
      searchLabel="Cari nama"
      empty="Belum ada klaim medical."
      filters={{
        pending: "Menunggu",
        approved: "Disetujui",
        rejected: "Ditolak",
      }}
      headings={["Nama", "Klaim", "Biaya", "Status"]}
      result={result}
      rows={result.rows.map((row) => ({
        ...row,
        cells: [
          <>
            <b className="font-semibold">{MEDICAL_TYPES[row.type]}</b>
            <span className="block text-[13px] text-muted">
              {longDate(row.treatedOn)}
            </span>
          </>,
          <>
            {rupiah(row.amount)}
            {row.approvedAmount !== null &&
              row.approvedAmount !== row.amount && (
                <span className="block text-[13px] text-muted">
                  Disetujui {rupiah(row.approvedAmount)}
                </span>
              )}
          </>,
          <Tag key="status" tone={REVIEW[row.status].tone}>
            {REVIEW[row.status].label}
          </Tag>,
        ],
      }))}
    />
  );
}
