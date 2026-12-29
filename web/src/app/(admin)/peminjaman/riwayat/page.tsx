import type { Metadata } from "next";
import { FacilityHeader } from "@/components/facilities/facility-header";
import { LoanList } from "@/components/facilities/loan-list";
import { Icon } from "@/components/ui/icon";
import { buttons } from "@/components/ui/styles";
import { listPastLoans } from "@/lib/server/admin/facilities";
import { readListInput } from "@/lib/server/admin/requests";
import { requireHr } from "@/lib/server/admin/session";
import { localDate } from "@/lib/server/time";
import { longDate } from "@/utils/format";

export const metadata: Metadata = { title: "Riwayat peminjaman" };

export default async function LoanHistoryPage({
  searchParams,
}: PageProps<"/peminjaman/riwayat">) {
  const user = await requireHr();
  const result = await listPastLoans(user, readListInput(await searchParams));
  return (
    <>
      <FacilityHeader description="Peminjaman yang sudah selesai">
        <a href="/peminjaman/riwayat/unduh" download className={buttons.soft}>
          <Icon name="download" size={20} />
          Unduh riwayat
        </a>
      </FacilityHeader>
      <LoanList
        path="/peminjaman/riwayat"
        filters={{
          returned: "Dikembalikan",
          rejected: "Ditolak",
          cancelled: "Dibatalkan",
        }}
        empty="Belum ada peminjaman yang selesai."
        today={localDate(new Date(), user.timezone)}
        result={result}
        lastHeading="Keterangan"
        rows={result.rows.map((loan) => ({
          loan,
          last: loan.returnedOn
            ? `Kembali ${longDate(loan.returnedOn)}`
            : (loan.reviewNote ?? ""),
        }))}
      />
    </>
  );
}
