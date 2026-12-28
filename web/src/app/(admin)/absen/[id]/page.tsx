import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProofCard } from "@/components/attendance/proof-card";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { buttons, panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { findAttendance } from "@/lib/server/admin/attendance";
import { parseId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";
import { longDate } from "@/utils/format";

export const metadata: Metadata = { title: "Detail absen" };

export default async function AttendanceDetailPage({
  params,
}: PageProps<"/absen/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const day = id && (await findAttendance(user, id));
  if (!day) notFound();
  const { employee } = day;

  return (
    <>
      <PageHeader
        title={employee.name}
        description={longDate(day.date, true)}
        backHref={`/absen?tanggal=${day.date}`}
        person={employee}
      >
        <Tag tone={day.status === "late" ? "warning" : "success"}>
          {day.status === "late" ? "Terlambat" : "Tepat waktu"}
        </Tag>
      </PageHeader>
      <section
        className={`${panel} flex flex-wrap items-center justify-between gap-4`}
      >
        <p className="min-w-0">
          <b className="block">{employee.position}</b>
          <span className="text-[15px] text-muted">
            {employee.division}, NIK {employee.number}
          </span>
        </p>
        <Link href={`/karyawan/${employee.id}`} className={buttons.soft}>
          Lihat karyawan
        </Link>
      </section>
      <FreshOnReturn>
        <div className="grid items-start gap-5 xl:grid-cols-2">
          {day.proofs.map((proof) => (
            <ProofCard key={proof.id} proof={proof} name={employee.name} />
          ))}
          {day.proofs.every((proof) => proof.type === "in") && (
            <p className={`${panel} text-muted`}>Belum ada absen pulang.</p>
          )}
        </div>
      </FreshOnReturn>
    </>
  );
}
