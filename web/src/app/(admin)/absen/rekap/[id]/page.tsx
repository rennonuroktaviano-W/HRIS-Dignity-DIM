import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrivalChart } from "@/components/recap/arrival-chart";
import { DayCalendar } from "@/components/recap/day-calendar";
import { DayTable } from "@/components/recap/day-table";
import { RecapHeader } from "@/components/recap/recap-header";
import { Summary } from "@/components/recap/summary";
import { parseId } from "@/lib/server/admin/id";
import { attendanceRecap, readRange } from "@/lib/server/admin/recap";
import { recapStats } from "@/lib/server/admin/recap-stats";
import { findEmployee } from "@/lib/server/admin/employees";
import { requireHr } from "@/lib/server/admin/session";
import { rangeQuery } from "@/utils/date-range";

export const metadata: Metadata = { title: "Rekap absen karyawan" };

export default async function EmployeeRecapPage({
  params,
  searchParams,
}: PageProps<"/absen/rekap/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const employee = id && (await findEmployee(user, id));
  if (!id || !employee) notFound();
  const range = await readRange(user, await searchParams);
  const recap = await attendanceRecap(user, range, id);
  const stats = recapStats(recap);
  const days = recap.rows[0]?.days ?? [];

  return (
    <>
      <RecapHeader
        title={employee.name}
        range={range}
        path={`/absen/rekap/${id}`}
        backHref={`/absen/rekap?${rangeQuery(range)}`}
        person={employee}
        employeeId={id}
        workingDays={recap.workingDays}
      />
      <Summary stats={stats} />
      <DayCalendar days={days} range={range} />
      {stats.present > 0 && (
        <ArrivalChart bins={stats.arrivals} workStart={user.workStart} />
      )}
      <DayTable days={days} />
    </>
  );
}
