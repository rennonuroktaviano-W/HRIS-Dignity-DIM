import { LEAVE } from "@/components/reviews/labels";
import Link from "@/components/ui/link";
import type { RecapDay } from "@/lib/server/admin/recap";
import { monthGrid } from "@/utils/calendar";
import type { DateRange } from "@/utils/date-range";
import { clock, longDate, longMonth } from "@/utils/format";
import { arrivalLabel } from "@/utils/punctuality";
import { ChartPanel, Legend } from "./chart-parts";

const DAYS = ["S", "S", "R", "K", "J", "S", "M"];

export const dayLabel = (day: RecapDay) =>
  day.status === "absent"
    ? "Tidak absen"
    : day.status === "present" || day.status === "late"
      ? arrivalLabel(day.status, day.late)
      : LEAVE[day.status];

const fillOf = ({ status }: RecapDay) =>
  status === "present"
    ? "bg-primary text-white"
    : status === "late"
      ? "bg-chart-late text-content"
      : status === "absent"
        ? "bg-chart-absent text-white"
        : "bg-chart-leave text-content";

/** Kalender kehadiran satu karyawan. Hari yang ada absennya bisa dibuka. */
export function DayCalendar({
  days,
  range,
}: {
  days: RecapDay[];
  range: DateRange;
}) {
  const byDate = new Map(days.map((day) => [day.date, day]));
  const months: string[] = [];
  for (let month = range.from.slice(0, 7); month <= range.to.slice(0, 7);) {
    months.push(month);
    const [year, number] = month.split("-").map(Number);
    month = new Date(Date.UTC(year, number, 1)).toISOString().slice(0, 7);
  }
  return (
    <ChartPanel
      title="Kalender kehadiran"
      about="Klik tanggal untuk membuka bukti absennya"
    >
      <Legend />
      <div className="grid gap-x-7 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
        {months.map((month) => (
          <section key={month} className="max-w-80">
            <h3 className="pb-2 text-[15px] font-bold">{longMonth(month)}</h3>
            <div
              aria-hidden="true"
              className="grid grid-cols-7 pb-1 text-center text-xs text-muted"
            >
              {DAYS.map((day, index) => (
                <span key={index}>{day}</span>
              ))}
            </div>
            <ul className="grid grid-cols-7 gap-1">
              {monthGrid(`${month}-01`)
                .filter((date, index) => index < 35 || date.startsWith(month))
                .map((date) => {
                  if (!date.startsWith(month)) return <li key={date} />;
                  const day = byDate.get(date);
                  const text = Number(date.slice(8));
                  const box =
                    "grid aspect-square place-items-center rounded-[10px] text-[13px] font-semibold";
                  if (!day) {
                    return (
                      <li key={date} className={`${box} text-muted`}>
                        {text}
                      </li>
                    );
                  }
                  const label = `${longDate(date, true)}: ${dayLabel(day)}${day.checkIn ? `, masuk ${clock(day.checkIn)}` : ""}`;
                  return (
                    <li key={date} title={label}>
                      {day.attendanceId ? (
                        <Link
                          href={`/absen/${day.attendanceId}`}
                          aria-label={label}
                          className={`${box} ${fillOf(day)} transition hover:scale-110`}
                        >
                          {text}
                        </Link>
                      ) : (
                        <span className={`${box} ${fillOf(day)}`}>
                          {text}
                          <span className="sr-only">{`, ${dayLabel(day)}`}</span>
                        </span>
                      )}
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>
    </ChartPanel>
  );
}
