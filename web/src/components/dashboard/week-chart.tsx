import { CountUp } from "@/components/ui/count-up";
import { heading, panel } from "@/components/ui/styles";
import type { dashboard } from "@/lib/server/admin/dashboard";
import { longDate } from "@/utils/format";

type Days = Awaited<ReturnType<typeof dashboard>>["week"];

const NAMES = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];

/** Jumlah karyawan yang absen setiap hari minggu lalu. */
export function WeekChart({
  days,
  employees,
}: {
  days: Days;
  employees: number;
}) {
  return (
    <section className={`${panel} grid content-start gap-4`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className={heading}>Kehadiran minggu lalu</h2>
        <p className="text-sm text-muted">dari {employees} karyawan</p>
      </div>
      <ul className="grid gap-3">
        {days.map(({ date, present, holiday }, index) => (
          <li
            key={date}
            title={longDate(date)}
            className="flex items-center gap-3 text-[15px]"
          >
            <span className="w-15 shrink-0 font-semibold">{NAMES[index]}</span>
            <span className="h-7 min-w-0 flex-1 overflow-hidden rounded-full bg-tint">
              <span
                style={{
                  width: `${employees ? Math.min(100, (present / employees) * 100) : 0}%`,
                  animationDelay: `${index * 80}ms`,
                }}
                className="block h-full animate-fill rounded-full bg-primary"
              />
            </span>
            <span className="w-24 shrink-0 truncate text-right">
              {holiday && present === 0 ? (
                <span className="text-sm text-muted" title={holiday}>
                  Libur
                </span>
              ) : (
                <>
                  <b className="tabular-nums">
                    <CountUp value={present} />
                  </b> orang
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
