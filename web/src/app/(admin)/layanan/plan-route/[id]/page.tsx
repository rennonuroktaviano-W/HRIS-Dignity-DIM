import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlanRoute } from "@/components/services/plan-route";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { buttons, panel } from "@/components/ui/styles";
import { parseId } from "@/lib/server/admin/id";
import { findPlanDay } from "@/lib/server/admin/plans";
import { requireHr } from "@/lib/server/admin/session";
import { longDate } from "@/utils/format";

export const metadata: Metadata = { title: "Plan route karyawan" };

export default async function PlanDayPage({
  params,
}: PageProps<"/layanan/plan-route/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const day = id && (await findPlanDay(user, id));
  if (!day) notFound();
  const done = day.stops.filter(({ status }) => status === "done").length;
  return (
    <>
      <PageHeader
        title={day.name}
        description={`${longDate(day.date, true)}, ${done} dari ${day.stops.length} plan selesai`}
        backHref="/layanan/plan-route"
        person={day}
      >
        <Link href={`/karyawan/${day.employeeId}`} className={buttons.soft}>
          Lihat karyawan
        </Link>
      </PageHeader>
      <section className={panel}>
        <PlanRoute stops={day.stops} />
      </section>
    </>
  );
}
