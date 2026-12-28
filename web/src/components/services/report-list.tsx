import { reviewReportAction } from "@/app/(admin)/layanan/actions";
import { REVIEW } from "@/components/reviews/labels";
import { ReviewButtons } from "@/components/reviews/review-buttons";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { heading, panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import type { PerformanceReport } from "@/types/services";
import { dateTime, measured } from "@/utils/format";
import { Attachments } from "./attachments";

/** Hasil kerja yang dikirim karyawan untuk diperiksa HR. */
export function ReportList({
  reports,
  name,
}: {
  reports: PerformanceReport[];
  name: string;
}) {
  return (
    <section id="laporan" className={`${panel} scroll-mt-5`}>
      <h2 className={heading}>Hasil kerja dari karyawan</h2>
      <p className="mt-0.5 mb-4 text-[15px] text-muted">
        Kalau disetujui, jumlahnya langsung masuk ke pencapaian target.
      </p>
      {reports.length === 0 && (
        <p className="py-6 text-center text-muted">
          Belum ada hasil kerja yang dikirim bulan ini.
        </p>
      )}
      <ul className="grid gap-3">
        {reports.map((report) => (
          <li key={report.id} className="grid gap-3 rounded-[20px] bg-field p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <b className="block wrap-break-word">{report.title}</b>
                <span className="text-[13px] text-muted">
                  {dateTime(report.submittedAt)}
                </span>
              </div>
              <Tag tone={REVIEW[report.status].tone}>
                {REVIEW[report.status].label}
              </Tag>
            </div>
            {report.amount !== null && (
              <p className="font-display text-[26px] leading-8 font-bold">
                +{measured(report.amount, report.unit ?? "")}
              </p>
            )}
            <p className="text-[15px] leading-6 wrap-break-word whitespace-pre-line">
              {report.note}
            </p>
            <Attachments files={report.files} />
            {report.reviewNote && (
              <p className="text-[15px] text-muted">
                Catatan HR: {report.reviewNote}
              </p>
            )}
            {report.status === "pending" && (
              <FreshOnReturn>
                <ReviewButtons
                  id={report.id}
                  subject={`hasil kerja ${name}`}
                  action={reviewReportAction}
                />
              </FreshOnReturn>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
