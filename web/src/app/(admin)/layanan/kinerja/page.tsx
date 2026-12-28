import type { Metadata } from "next";
import Link from "next/link";
import { CopyTargetsButton } from "@/components/services/copy-targets-button";
import { PeriodSearch } from "@/components/services/period-search";
import { ProgressBar } from "@/components/services/progress-bar";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { panel } from "@/components/ui/styles";
import { listPerformance } from "@/lib/server/admin/performance";
import { readListInput } from "@/lib/server/admin/requests";
import { requireHr } from "@/lib/server/admin/session";
import { addPeriods, periodOptions, pickPeriod } from "@/lib/server/periods";
import { longMonth } from "@/utils/format";

export const metadata: Metadata = { title: "Kinerja" };

const PATH = "/layanan/kinerja";

export default async function PerformancePage({
  searchParams,
}: PageProps<"/layanan/kinerja">) {
  const user = await requireHr();
  const params = await searchParams;
  const { search, page } = readListInput(params);
  const period = pickPeriod(user, params.bulan);
  const result = await listPerformance(user, { period, search, page });
  return (
    <>
      <PageHeader
        title="Kinerja"
        description={`Target dan pencapaian ${longMonth(period)}`}
        backHref="/layanan"
      >
        <CopyTargetsButton
          key={period}
          period={period}
          from={longMonth(addPeriods(period, -1))}
        />
      </PageHeader>
      <section className={panel}>
        <PeriodSearch
          path={PATH}
          period={period}
          periods={periodOptions(user)}
          search={search}
        />
        {result.rows.length === 0 && (
          <p className="py-8 text-center text-muted">
            Tidak ada karyawan yang cocok.
          </p>
        )}
        <ul>
          {result.rows.map((row) => (
            <li key={row.id} className="group">
              <Link
                href={`${PATH}/${row.id}?bulan=${period}`}
                className="grid min-h-17 items-center gap-x-6 gap-y-2 rounded-2xl px-4 py-3 text-[15px] leading-[21px] transition group-odd:bg-row hover:bg-segment md:grid-cols-2"
              >
                <span className="min-w-0">
                  <b className="block font-bold wrap-break-word">{row.name}</b>
                  <span className="block text-[13px] text-muted">
                    {row.position}
                  </span>
                </span>
                {row.targets > 0 ? (
                  <ProgressBar
                    percent={row.score ?? 0}
                    label={`${row.targets} target`}
                  />
                ) : (
                  <span className="text-muted">Belum ada target</span>
                )}
              </Link>
            </li>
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
