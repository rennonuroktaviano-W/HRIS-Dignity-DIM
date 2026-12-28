import type { Metadata } from "next";
import { ArrivalChart } from "@/components/recap/arrival-chart";
import { DivisionChart } from "@/components/recap/division-chart";
import { OftenLate, Podium } from "@/components/recap/podium";
import { RecapHeader } from "@/components/recap/recap-header";
import { RecapTable } from "@/components/recap/recap-table";
import { Summary } from "@/components/recap/summary";
import { TrendChart } from "@/components/recap/trend-chart";
import { list } from "@/components/ui/styles";
import { attendanceRecap, readRange } from "@/lib/server/admin/recap";
import { recapStats } from "@/lib/server/admin/recap-stats";
import { requireHr } from "@/lib/server/admin/session";
import { rangeQuery } from "@/utils/date-range";

export const metadata: Metadata = { title: "Rekap absen" };

const PATH = "/absen/rekap";

export default async function RecapPage({
  searchParams,
}: PageProps<"/absen/rekap">) {
  const user = await requireHr();
  const range = await readRange(user, await searchParams);
  const recap = await attendanceRecap(user, range);
  const stats = recapStats(recap);
  const query = rangeQuery(range);
  const personHref = (id: number) => `${PATH}/${id}?${query}`;

  return (
    <>
      <RecapHeader
        title="Rekap absen"
        range={range}
        path={PATH}
        backHref="/absen"
        workingDays={recap.workingDays}
      />
      {stats.trend.length === 0 ? (
        <p className={list.empty}>Belum ada catatan absen di rentang ini.</p>
      ) : (
        <>
          <Summary stats={stats} />
          <TrendChart trend={stats.trend} trendUnit={stats.trendUnit} />
          <div className="grid gap-5 xl:grid-cols-2">
            <Podium people={stats.diligent} href={personHref} />
            <OftenLate people={stats.oftenLate} href={personHref} />
            <ArrivalChart bins={stats.arrivals} workStart={user.workStart} />
            <DivisionChart divisions={stats.divisions} />
          </div>
        </>
      )}
      <RecapTable
        query={query}
        rows={recap.rows.map((row) => ({ ...row, days: undefined }))}
      />
      <p className="px-1 text-[13px] text-muted">
        Hadir sudah termasuk terlambat dan absen luar yang ditolak. Tidak absen
        dihitung dari hari kerja yang sudah lewat, sejak karyawan terdaftar di
        Dignity.
      </p>
    </>
  );
}
