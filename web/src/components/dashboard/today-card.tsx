import { CountUp } from "@/components/ui/count-up";
import { Icon, type IconName } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import type { attendanceOn, DayStatus } from "@/lib/server/admin/attendance";

/** Lebih dari ini, kotaknya tidak lagi mudah dibaca. */
const MAX_BOXES = 120;

const LOOK: Record<
  DayStatus,
  { label: string; box: string; icon?: IconName }
> = {
  present: {
    label: "tepat waktu",
    box: "bg-highlight text-content",
    icon: "check",
  },
  late: {
    label: "terlambat",
    box: "bg-warning-soft text-warning",
    icon: "clock",
  },
  leave: {
    label: "cuti atau izin",
    box: "bg-info-soft text-info",
    icon: "calendar",
  },
  absent: { label: "belum absen", box: "bg-deep-light" },
};

const STATUSES = Object.keys(LOOK) as DayStatus[];

/** Absen hari ini, satu kotak untuk setiap karyawan. */
export function TodayCard({
  everyone,
  counts,
  dayOff,
}: Awaited<ReturnType<typeof attendanceOn>>) {
  return (
    <section className="grid content-start gap-5 rounded-[32px] bg-deep p-6 text-white sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[15px] text-on-deep">
            Sudah absen hari ini{dayOff && `, ${dayOff.toLowerCase()}`}
          </h2>
          <p className="font-display text-[44px] leading-tight font-bold tracking-tight sm:text-[60px]">
            <CountUp value={counts.present + counts.late} /> dari {everyone.length}
          </p>
        </div>
        <Link
          href="/absen"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-deep-light px-5 text-[15px] font-bold transition hover:bg-primary"
        >
          Lihat absen
          <Icon name="arrow" size={19} />
        </Link>
      </div>
      <ul aria-hidden="true" className="flex flex-wrap gap-2">
        {everyone.slice(0, MAX_BOXES).map(({ employeeId, name, status }, index) => (
          <li
            key={employeeId}
            title={`${name}, ${LOOK[status].label}`}
            style={{ animationDelay: `${index * 12}ms` }}
            className={`grid size-9 animate-pop place-items-center rounded-xl sm:size-10 ${LOOK[status].box}`}
          >
            {LOOK[status].icon && <Icon name={LOOK[status].icon} size={18} />}
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-x-5 gap-y-2.5 text-sm">
        {STATUSES.map((status) => (
          <li key={status} className="flex items-center gap-2">
            <span
              className={`grid size-6 place-items-center rounded-lg ${LOOK[status].box}`}
            >
              {LOOK[status].icon && <Icon name={LOOK[status].icon} size={14} />}
            </span>
            {counts[status]} {LOOK[status].label}
          </li>
        ))}
      </ul>
    </section>
  );
}
