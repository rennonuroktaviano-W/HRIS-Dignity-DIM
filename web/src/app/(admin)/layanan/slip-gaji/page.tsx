import type { Metadata } from "next";
import { PayslipRow } from "@/components/services/payslip-row";
import { PeriodSearch } from "@/components/services/period-search";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { panel } from "@/components/ui/styles";
import { listCompanyPayslips } from "@/lib/server/admin/payslips";
import { readListInput } from "@/lib/server/admin/requests";
import { requireHr } from "@/lib/server/admin/session";
import { periodOptions, pickPeriod } from "@/lib/server/periods";
import { longMonth } from "@/utils/format";

export const metadata: Metadata = { title: "Pay slip" };

const PATH = "/layanan/slip-gaji";

export default async function PayslipsPage({
  searchParams,
}: PageProps<"/layanan/slip-gaji">) {
  const user = await requireHr();
  const params = await searchParams;
  const { search, page } = readListInput(params);
  const period = pickPeriod(user, params.bulan);
  const result = await listCompanyPayslips(user, { period, search, page });
  return (
    <>
      <PageHeader
        title="Pay slip"
        description={`${longMonth(period)}, ${result.filled} dari ${result.total} karyawan sudah ada slipnya`}
        backHref="/layanan"
      />
      <section className={panel}>
        <PeriodSearch
          path={PATH}
          period={period}
          periods={periodOptions(user)}
          search={search}
        />
        <p className="mb-4 px-1 text-[15px] text-muted">
          Slip berupa PDF, paling besar 8 MB. Setiap karyawan hanya bisa membuka
          miliknya sendiri.
        </p>
        {result.rows.length === 0 && (
          <p className="py-8 text-center text-muted">
            Tidak ada karyawan yang cocok.
          </p>
        )}
        <ul className="grid gap-2">
          {result.rows.map((row) => (
            <PayslipRow
              key={`${row.employeeId}-${period}`}
              row={row}
              period={period}
            />
          ))}
        </ul>
        <Pagination
          page={result.page}
          pages={result.pages}
          summary={`Halaman ${result.page} dari ${result.pages}`}
          href={(next) =>
            `${PATH}?${new URLSearchParams({
              bulan: period,
              ...(search && { cari: search }),
              halaman: String(next),
            })}`
          }
        />
      </section>
    </>
  );
}
