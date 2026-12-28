import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PeriodSearch } from "@/components/services/period-search";
import { ReportList } from "@/components/services/report-list";
import { TargetForm, TargetRow } from "@/components/services/targets";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { PageHeader } from "@/components/ui/page-header";
import { panel } from "@/components/ui/styles";
import { findEmployee } from "@/lib/server/admin/employees";
import { parseId } from "@/lib/server/admin/id";
import { employeeTargets } from "@/lib/server/admin/performance";
import { requireHr } from "@/lib/server/admin/session";
import { periodOptions, pickPeriod } from "@/lib/server/periods";
import { longMonth } from "@/utils/format";

export const metadata: Metadata = { title: "Kinerja karyawan" };

export default async function EmployeePerformancePage({
  params,
  searchParams,
}: PageProps<"/layanan/kinerja/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const employee = id && (await findEmployee(user, id));
  if (!employee) notFound();
  const period = pickPeriod(user, (await searchParams).bulan);
  const { targets, score, reports } = await employeeTargets(user, employee.id, period);
  return (
    <>
      <PageHeader
        title={employee.name}
        description={
          targets.length > 0
            ? `Pencapaian ${longMonth(period)} ${score}%`
            : `Belum ada target ${longMonth(period)}`
        }
        backHref={`/layanan/kinerja?bulan=${period}`}
        person={employee}
      />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-5">
          <section className={panel}>
            <PeriodSearch
              path={`/layanan/kinerja/${employee.id}`}
              period={period}
              periods={periodOptions(user)}
            />
            {targets.length === 0 && (
              <p className="py-8 text-center text-muted">
                Tambahkan target pertama untuk bulan ini.
              </p>
            )}
            <ul className="grid gap-3">
              {targets.map((target) => (
                <TargetRow key={target.id} target={target} />
              ))}
            </ul>
          </section>
          <ReportList reports={reports} name={employee.name} />
        </div>
        <FreshOnReturn>
          <TargetForm key={period} employeeId={employee.id} period={period} />
        </FreshOnReturn>
      </div>
    </>
  );
}
