import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { reviewResignAction } from "@/app/(admin)/karyawan/resign/actions";
import { ActiveButton } from "@/components/employees/employee-actions";
import { REVIEW } from "@/components/reviews/labels";
import { ReviewButtons } from "@/components/reviews/review-buttons";
import { Attachments } from "@/components/services/attachments";
import { Facts } from "@/components/ui/facts";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { buttons, panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { parseId } from "@/lib/server/admin/id";
import { findResign } from "@/lib/server/admin/resign";
import { requireHr } from "@/lib/server/admin/session";
import { dateTime, longDate } from "@/utils/format";

export const metadata: Metadata = { title: "Detail resign" };

export default async function ResignDetailPage({
  params,
}: PageProps<"/karyawan/resign/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const resign = id && (await findResign(user, id));
  if (!resign) notFound();
  const { employee } = resign;
  const hasLeft = resign.status === "approved" && !employee.isActive;

  return (
    <>
      <PageHeader
        title={employee.name}
        description={`Resign, terakhir kerja ${longDate(resign.lastDay)}`}
        backHref="/karyawan/resign"
        person={employee}
      >
        <Tag tone={hasLeft ? "neutral" : REVIEW[resign.status].tone}>
          {hasLeft ? "Sudah keluar" : REVIEW[resign.status].label}
        </Tag>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className={`${panel} grid gap-5`}>
          <h2 className="font-display text-[21px] leading-7 font-bold">Pengajuan</h2>
          <Facts
            rows={[
              ["Hari kerja terakhir", longDate(resign.lastDay, true)],
              ["Alasan", resign.reason],
              ["Diajukan", dateTime(resign.submittedAt)],
              ["Diputuskan oleh", resign.reviewer],
              [
                "Waktu keputusan",
                resign.reviewedAt && dateTime(resign.reviewedAt),
              ],
              ["Catatan HR", resign.reviewNote],
            ]}
          />
          {resign.files.length > 0 ? (
            <div className="grid gap-2">
              <h3 className="text-[15px] font-bold">Lampiran</h3>
              <Attachments files={resign.files} />
            </div>
          ) : (
            <p className="text-[15px] text-muted">Tidak ada lampiran.</p>
          )}
          {resign.status === "pending" && (
            <FreshOnReturn>
              <ReviewButtons
                id={resign.id}
                subject={`resign ${employee.name}`}
                action={reviewResignAction}
              />
            </FreshOnReturn>
          )}
        </section>
        <div className="grid gap-5">
          <section className={`${panel} grid gap-5`}>
            <h2 className="font-display text-[21px] leading-7 font-bold">Karyawan</h2>
            <Facts
              rows={[
                ["NIK", employee.number],
                ["Jabatan", employee.position],
                ["Divisi", employee.division],
                [
                  "Bergabung",
                  employee.joinedOn && longDate(employee.joinedOn),
                ],
              ]}
            />
            <Link href={`/karyawan/${employee.id}`} className={buttons.soft}>
              Lihat karyawan
            </Link>
          </section>
          {resign.status === "approved" &&
            employee.isActive &&
            employee.id !== user.employeeId && (
              <section className={`${panel} grid gap-4`}>
                <div>
                  <h2 className="font-display text-[21px] leading-7 font-bold">Tutup akun</h2>
                  <p className="mt-0.5 text-[15px] text-muted">
                    Lakukan setelah hari kerja terakhirnya selesai. Riwayat absen
                    dan cutinya tetap tersimpan.
                  </p>
                </div>
                <FreshOnReturn>
                  <ActiveButton id={employee.id} name={employee.name} isActive />
                </FreshOnReturn>
              </section>
            )}
        </div>
      </div>
    </>
  );
}
