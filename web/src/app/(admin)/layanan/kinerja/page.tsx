import type { Metadata } from "next";
import { CopyTargetsButton } from "@/components/services/copy-targets-button";
import { PeriodSearch } from "@/components/services/period-search";
import { PendingReports } from "@/components/services/pending-reports";
import { ProgressBar } from "@/components/services/progress-bar";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { list } from "@/components/ui/styles";
import { listPerformance, pendingReports } from "@/lib/server/admin/performance";
import { readListInput } from "@/lib/server/admin/requests";
import { requireHr } from "@/lib/server/admin/session";
import { addPeriods, periodOptions, pickPeriod } from "@/lib/server/periods";
import { longMonth } from "@/utils/format";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { ServiceTabs } from "@/components/services/service-tabs";

export const metadata: Metadata = { title: "Kinerja" };

const PATH = "/layanan/kinerja";

export default async function PerformancePage({
  searchParams,
}: PageProps<"/layanan/kinerja">) {
  const user = await requireHr();
  const params = await searchParams;
  const { search, page } = readListInput(params);
  const period = pickPeriod(user, params.bulan);
  const [result, reports] = await Promise.all([
    listPerformance(user, { period, search, page }),
    pendingReports(user),
  ]);
  return (
    <>
      <PageHeader
        title="Kinerja"
        description={`Target dan pencapaian ${longMonth(period)}`}
      >
        <CopyTargetsButton
          key={period}
          period={period}
          from={longMonth(addPeriods(period, -1))}
        />
      </PageHeader>
      <ServiceTabs />
      <PendingReports reports={reports} />
      <section>
        <PeriodSearch
          path={PATH}
          period={period}
          periods={periodOptions(user)}
          search={search}
        />
        {result.rows.length === 0 && (
          <p className={list.empty}>
            Tidak ada karyawan yang cocok.
          </p>
        )}
        <ul className={`${list.frame} ${list.body} empty:hidden`}>
          {result.rows.map((row) => (
            <li key={row.id}>
              <Link
                href={`${PATH}/${row.id}?bulan=${period}`}
                className={`grid items-center gap-x-6 gap-y-2 md:grid-cols-2 ${list.row}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <PersonAvatar name={row.name} picture={row.picture} />
                  <span className="min-w-0">
                    <b className="block font-bold wrap-break-word">{row.name}</b>
                    <span className="block text-[13px] text-muted">
                      {row.position}
                    </span>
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
