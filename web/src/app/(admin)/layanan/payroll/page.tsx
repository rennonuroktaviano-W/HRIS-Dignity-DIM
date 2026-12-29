import type { Metadata } from "next";
import { PayrollCards } from "@/components/payroll/payroll-cards";
import { PayrollTable } from "@/components/payroll/payroll-table";
import {
  CopyPayrollsButton,
  PublishButton,
} from "@/components/payroll/period-actions";
import { PeriodSearch } from "@/components/services/period-search";
import { ServiceTabs } from "@/components/services/service-tabs";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { list } from "@/components/ui/styles";
import { listPayrolls } from "@/lib/server/admin/payroll";
import { readListInput } from "@/lib/server/admin/requests";
import { requireHr } from "@/lib/server/admin/session";
import { findCompanyProfile } from "@/lib/server/company";
import { periodOptions, pickPeriod } from "@/lib/server/periods";
import { payPeriod } from "@/utils/payroll";

export const metadata: Metadata = { title: "Payroll" };

const PATH = "/layanan/payroll";

export default async function PayrollPage({
  searchParams,
}: PageProps<"/layanan/payroll">) {
  const user = await requireHr();
  const params = await searchParams;
  const { search, page } = readListInput(params);
  const period = pickPeriod(user, params.bulan);
  const isTable = params.tampilan === "tabel";
  const [result, company] = await Promise.all([
    listPayrolls(user, { period, search, page }),
    findCompanyProfile(user.companyId),
  ]);
  const { employees, published, drafts, copyable, rows } = result;
  const link = (table: boolean, next = 1) =>
    `${PATH}?${new URLSearchParams({
      bulan: period,
      ...(search && { cari: search }),
      ...(table && { tampilan: "tabel" }),
      ...(next > 1 && { halaman: String(next) }),
    })}`;
  return (
    <>
      <PageHeader
        title="Payroll"
        description={`${published} dari ${employees} karyawan sudah terbit slipnya`}
      >
        {copyable > 0 && (
          <CopyPayrollsButton period={period} count={copyable} />
        )}
        {drafts > 0 && (
          <PublishButton
            period={period}
            label={`Terbitkan ${drafts} slip`}
            title={`Terbitkan ${drafts} slip?`}
          />
        )}
      </PageHeader>
      <ServiceTabs />
      <section>
        <div className="flex flex-wrap items-start justify-between gap-x-4">
          <div className="min-w-0 flex-1 basis-120">
            <PeriodSearch
              path={PATH}
              period={period}
              periods={periodOptions(user)}
              search={search}
              label="Periode"
              describe={payPeriod}
            >
              {isTable && <input type="hidden" name="tampilan" value="tabel" />}
            </PeriodSearch>
          </div>
          <nav
            aria-label="Tampilan payroll"
            className="mb-4 flex gap-1.5 self-center"
          >
            {[false, true].map((table) => (
              <Link
                key={String(table)}
                href={link(table, result.page)}
                motion="none"
                aria-current={table === isTable ? "true" : undefined}
                className={`inline-flex h-11 items-center rounded-full px-4 text-[15px] font-semibold transition ${
                  table === isTable
                    ? "animate-pill bg-deep text-white"
                    : "bg-canvas hover:bg-tint"
                }`}
              >
                {table ? "Tabel" : "Struk"}
              </Link>
            ))}
          </nav>
        </div>
        {rows.length === 0 ? (
          <p className={list.empty}>Tidak ada karyawan yang cocok.</p>
        ) : isTable ? (
          <PayrollTable result={result} period={period} />
        ) : (
          <PayrollCards rows={rows} period={period} company={company.name} />
        )}
        <Pagination
          page={result.page}
          pages={result.pages}
          summary={`Halaman ${result.page} dari ${result.pages}`}
          href={(next) => link(isTable, next)}
        />
      </section>
    </>
  );
}
