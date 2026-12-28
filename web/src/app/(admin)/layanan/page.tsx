import type { Metadata } from "next";
import { ServiceCards } from "@/components/services/service-cards";
import { WaitingList } from "@/components/services/waiting-list";
import { PageHeader } from "@/components/ui/page-header";
import { servicesOverview } from "@/lib/server/admin/services";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Layanan" };

export default async function ServicesPage() {
  const overview = await servicesOverview(await requireHr());
  const { ticket, medical, performance } = overview.pending;
  const waiting = ticket + medical + performance;
  return (
    <>
      <PageHeader
        title="Layanan"
        description={
          waiting > 0
            ? `${waiting} kiriman karyawan menunggu jawabanmu`
            : "Semua kebutuhan karyawan di satu tempat"
        }
      />
      <ServiceCards overview={overview} />
      <WaitingList items={overview.waiting} />
    </>
  );
}
