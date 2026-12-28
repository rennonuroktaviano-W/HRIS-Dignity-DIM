import type { Metadata } from "next";
import { PayslipRow } from "@/components/services/payslip-row";
import { PeriodSearch } from "@/components/services/period-search";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { list } from "@/components/ui/styles";
import { listCompanyPayslips } from "@/lib/server/admin/payslips";
import { readListInput } from "@/lib/server/admin/requests";
import { requireHr } from "@/lib/server/admin/session";
import { periodOptions, pickPeriod } from "@/lib/server/periods";
import { longMonth } from "@/utils/format";
import { ServiceTabs } from "@/components/services/service-tabs";

export const metadata: Metadata = { title: "Slip gaji" };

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
        title="Slip gaji"
        description={`${longMonth(period)}, ${result.filled} dari ${result.total} karyawan sudah ada slipnya`}
      />
      <ServiceTabs />
      <section>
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
          <p className={list.empty}>
            Tidak ada karyawan yang cocok.
          </p>
        )}
        <ul className={`${list.frame} ${list.body} empty:hidden`}>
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
