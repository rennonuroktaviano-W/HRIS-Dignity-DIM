import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { visitLabel } from "@/components/services/labels";
import { Facts } from "@/components/ui/facts";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { buttons, panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { parseId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";
import { findVisit } from "@/lib/server/admin/visits";
import { dateTime, longDate } from "@/utils/format";

export const metadata: Metadata = { title: "Detail kunjungan" };

export default async function VisitPage({
  params,
}: PageProps<"/layanan/kunjungan/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const visit = id && (await findVisit(user, id));
  if (!visit) notFound();
  const { label, tone } = visitLabel(visit);
  return (
    <>
      <PageHeader
        title={visit.client}
        description={`Kunjungan ${visit.name}, ${longDate(visit.date, true)}`}
        backHref="/layanan/kunjungan"
        person={visit}
      >
        <Tag tone={tone}>{label}</Tag>
      </PageHeader>
      <section className={`${panel} grid gap-5`}>
        <Facts
          rows={[
            ["Tujuan", visit.purpose],
            ["Alamat", visit.address],
            ["Direncanakan", dateTime(visit.plannedAt)],
            [
              visit.status === "cancelled" ? "Alasan batal" : "Hasil",
              visit.result,
            ],
            ["Dilaporkan", visit.reportedAt && dateTime(visit.reportedAt)],
          ]}
        />
        <div className="flex flex-wrap gap-3">
          <a
            href={`https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: visit.address })}`}
            target="_blank"
            rel="noreferrer"
            className={buttons.soft}
          >
            Buka di peta
          </a>
          <Link href={`/karyawan/${visit.employeeId}`} className={buttons.soft}>
            Lihat karyawan
          </Link>
        </div>
      </section>
    </>
  );
}
