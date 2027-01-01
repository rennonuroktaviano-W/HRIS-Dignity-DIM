import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { reviewLeaveAction } from "@/app/(admin)/cuti/actions";
import { LEAVE, REVIEW } from "@/components/reviews/labels";
import { ReviewButtons } from "@/components/reviews/review-buttons";
import { Facts } from "@/components/ui/facts";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { Photo } from "@/components/ui/photo";
import { buttons, panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { parseId } from "@/lib/server/admin/id";
import { findLeave } from "@/lib/server/admin/leave";
import { requireHr } from "@/lib/server/admin/session";
import { dateRange, dateTime } from "@/utils/format";

export const metadata: Metadata = { title: "Detail cuti atau izin" };

export default async function LeaveDetailPage({
  params,
}: PageProps<"/cuti/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const leave = id && (await findLeave(user, id));
  if (!leave) notFound();
  const { employee } = leave;
  const type = LEAVE[leave.type];

  return (
    <>
      <PageHeader
        title={employee.name}
        description={`${type}, ${leave.days} hari kerja`}
        backHref="/cuti"
        person={employee}
      >
        <Tag tone={REVIEW[leave.status].tone}>
          {REVIEW[leave.status].label}
        </Tag>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className={`${panel} grid gap-5`}>
          <h2 className="font-display text-[21px] leading-7 font-bold">Pengajuan</h2>
          <Facts
            rows={[
              ["Jenis", type],
              ["Tanggal", dateRange(leave.start, leave.end)],
              ["Lama", `${leave.days} hari kerja`],
              ["Alasan", leave.reason],
              ["Diajukan", dateTime(leave.submittedAt)],
              [
                "Dikirim ke",
                {
                  hr: "HR",
                  head: `Head divisi${leave.approver ? `, ${leave.approver}` : " (belum ada)"}`,
                  deputy: `Head pengganti${leave.approver ? `, ${leave.approver}` : " (belum ada)"}`,
                  employee: `Karyawan${leave.approver ? `, ${leave.approver}` : " (sudah tidak aktif)"}`,
                }[leave.sendTo],
              ],
              [
                `Sisa cuti ${leave.start.slice(0, 4)}`,
                `${leave.leaveLeft} hari`,
              ],
              [
                "Juga tidak masuk",
                leave.colleagues.length > 0
                  ? leave.colleagues.join(", ")
                  : "Tidak ada",
              ],
              ["Jabatan", employee.position],
              ["NIK", employee.number],
              ["Diputuskan oleh", leave.reviewer],
              [
                "Waktu keputusan",
                leave.reviewedAt && dateTime(leave.reviewedAt),
              ],
              ["Catatan", leave.reviewNote],
            ]}
          />
          {leave.status === "pending" && leave.approver && (
            <p className="rounded-2xl bg-info-soft px-4 py-3 text-[15px] text-info">
              Menunggu keputusan {leave.approver}. Kamu tetap bisa
              memutuskannya kalau ia sedang tidak ada.
            </p>
          )}
          {leave.status === "pending" && (
            <FreshOnReturn>
              <ReviewButtons
                id={leave.id}
                subject={`${type.toLowerCase()} ${employee.name}`}
                action={reviewLeaveAction}
              />
            </FreshOnReturn>
          )}
          <Link href={`/karyawan/${employee.id}`} className={buttons.soft}>
            Lihat karyawan
          </Link>
        </section>
        <section className={`${panel} grid gap-5`}>
          <h2 className="font-display text-[21px] leading-7 font-bold">Foto lampiran</h2>
          {leave.hasPhoto ? (
            <Photo
              src={`/cuti/foto/${leave.id}`}
              alt={`Lampiran ${type.toLowerCase()} ${employee.name}`}
              className="max-h-[560px] min-h-40 w-full object-contain"
            />
          ) : (
            <p className="text-muted">Karyawan tidak melampirkan foto.</p>
          )}
        </section>
      </div>
    </>
  );
}
