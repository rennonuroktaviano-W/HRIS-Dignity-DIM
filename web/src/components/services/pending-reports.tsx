import Link from "@/components/ui/link";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { heading } from "@/components/ui/styles";
import type { pendingReports } from "@/lib/server/admin/performance";
import { longMonth, measured } from "@/utils/format";

/** Hasil kerja yang menunggu diperiksa. Hilang kalau semuanya sudah beres. */
export function PendingReports({
  reports,
}: {
  reports: Awaited<ReturnType<typeof pendingReports>>;
}) {
  if (reports.length === 0) return null;
  return (
    <section className="rounded-[28px] bg-highlight-soft p-5 sm:p-6">
      <h2 className={heading}>Hasil kerja yang perlu kamu periksa</h2>
      <ul className="stagger mt-4 grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
        {reports.map((report) => (
          <li key={report.id}>
            <Link
              href={`/layanan/kinerja/${report.employeeId}?bulan=${report.period}#laporan`}
              className="flex h-full items-center gap-3 rounded-[22px] bg-surface p-3 transition hover:brightness-97 active:scale-[0.97]"
            >
              <PersonAvatar name={report.name} picture={report.picture} />
              <span className="min-w-0 flex-1">
                <b className="block truncate">{report.name}</b>
                <span className="block text-[13px] text-muted wrap-break-word">
                  {report.title}, {longMonth(report.period)}
                </span>
              </span>
              {report.amount !== null && (
                <b className="font-display text-lg whitespace-nowrap">
                  +{measured(report.amount, report.unit ?? "")}
                </b>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
