import { CountUp } from "@/components/ui/count-up";
import type { RecapStats } from "@/lib/server/admin/recap-stats";
import { duration } from "@/utils/punctuality";
import { KINDS, arrivalText } from "./labels";

/** Angka utama rekap, lalu pembagian semua hari karyawan. */
export function Summary({ stats }: { stats: RecapStats }) {
  const { attendanceRate, onTimeRate, totals, present, arrival } = stats;
  const total = present + totals.leave + totals.absent;
  const tiles = [
    {
      label: "Kehadiran",
      percent: attendanceRate,
      note: `${present} dari ${present + totals.absent} hari kerja`,
    },
    {
      label: "Tepat waktu",
      percent: onTimeRate,
      note: `${totals.onTime} dari ${present} kali hadir`,
    },
  ];
  return (
    <section className="grid gap-5 rounded-[32px] bg-deep p-5 text-white sm:p-7">
      <h2 className="sr-only">Ringkasan</h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
        {tiles.map(({ label, percent, note }) => (
          <Tile key={label} label={label} note={note}>
            {percent === null ? (
              "-"
            ) : (
              <>
                <CountUp value={percent} />%
              </>
            )}
          </Tile>
        ))}
        <Tile
          label="Terlambat"
          note={
            totals.late > 0
              ? `rata-rata ${duration(stats.lateMinutes / totals.late)}`
              : "tidak ada yang terlambat"
          }
        >
          <CountUp value={totals.late} />
          <span className="text-[21px] leading-none"> kali</span>
        </Tile>
        <Tile label="Rata-rata jam datang" note="dari semua absen masuk">
          {arrivalText(arrival)}
        </Tile>
      </dl>
      {total > 0 && (
        <div className="grid gap-3">
          <div
            aria-hidden="true"
            className="flex h-5 animate-fill gap-0.5 overflow-hidden rounded-full"
          >
            {KINDS.map(
              ({ key, fill }) =>
                totals[key] > 0 && (
                  <span
                    key={key}
                    style={{ flexGrow: totals[key] }}
                    className={`min-w-1 ${key === "onTime" ? "bg-highlight" : fill}`}
                  />
                ),
            )}
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[15px]">
            {KINDS.map(({ key, label, fill }) => (
              <li key={key} className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={`size-3 rounded-full ${key === "onTime" ? "bg-highlight" : fill}`}
                />
                {label}
                <b>{totals[key]}</b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

const Tile = ({
  label,
  note,
  children,
}: {
  label: string;
  note: string;
  children: React.ReactNode;
}) => (
  <div>
    <dt className="text-[15px] text-on-deep">{label}</dt>
    <dd>
      <b className="block font-display text-[40px] leading-12 font-bold">
        {children}
      </b>
      <span className="block text-[13px] text-on-deep">{note}</span>
    </dd>
  </div>
);
