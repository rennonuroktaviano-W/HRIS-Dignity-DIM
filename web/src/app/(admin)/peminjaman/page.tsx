import type { Metadata } from "next";
import { FacilityHeader } from "@/components/facilities/facility-header";
import { LoanActions } from "@/components/facilities/loan-actions";
import { LoanList } from "@/components/facilities/loan-list";
import { listActiveLoans, listFreeUnits } from "@/lib/server/admin/facilities";
import { readListInput } from "@/lib/server/admin/requests";
import { requireHr } from "@/lib/server/admin/session";
import { localDate } from "@/lib/server/time";

export const metadata: Metadata = { title: "Peminjaman Fasilitas" };

export default async function LoansPage({
  searchParams,
}: PageProps<"/peminjaman">) {
  const user = await requireHr();
  const result = await listActiveLoans(user, readListInput(await searchParams));
  const { pending, late } = result.totals;
  const freeUnits = await listFreeUnits(user, [
    ...new Set(
      result.rows
        .filter(({ status }) => status === "approved")
        .map(({ itemId }) => itemId),
    ),
  ]);
  return (
    <>
      <FacilityHeader
        description={
          [
            pending > 0 && `${pending} menunggu keputusan`,
            late > 0 && `${late} terlambat dikembalikan`,
          ]
            .filter(Boolean)
            .join(", ") || "Tidak ada yang menunggu keputusan"
        }
      />
      <LoanList
        path="/peminjaman"
        filters={{
          pending: "Menunggu",
          approved: "Disetujui",
          borrowed: "Dipinjam",
          late: "Terlambat",
        }}
        empty="Belum ada barang yang dipinjam. Pengajuan karyawan muncul di sini."
        today={localDate(new Date(), user.timezone)}
        result={result}
        lastHeading="Keputusan"
        rows={result.rows.map((loan) => ({
          loan,
          last: (
            <LoanActions
              loan={loan}
              units={freeUnits.filter(({ itemId }) => itemId === loan.itemId)}
            />
          ),
        }))}
      />
    </>
  );
}
