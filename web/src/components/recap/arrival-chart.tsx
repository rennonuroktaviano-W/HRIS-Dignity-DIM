import type { RecapStats } from "@/lib/server/admin/recap-stats";
import { minutesToClock, toMinutes } from "@/utils/punctuality";
import { ticksFor } from "@/utils/ticks";
import { CHART_HEIGHT, ChartPanel, Grid, Tip } from "./chart-parts";

/** Jam berapa karyawan biasanya datang, dibelah oleh garis jam masuk. */
export function ArrivalChart({
  bins,
  workStart,
}: {
  bins: RecapStats["arrivals"];
  workStart: string;
}) {
  const start = toMinutes(workStart);
  const ticks = ticksFor(Math.max(1, ...bins.map(({ count }) => count)));
  const max = ticks.at(-1)!;
  const last = bins.length - 1;
  const title = (index: number) => {
    const { from, size } = bins[index];
    if (index === 0) return `Sebelum ${minutesToClock(start + from + size)}`;
    if (index === last) return `Setelah ${minutesToClock(start + from)}`;
    return `${minutesToClock(start + from)} sampai ${minutesToClock(start + from + size)}`;
  };
  return (
    <ChartPanel
      title="Jam datang"
      about={`Kapan karyawan absen masuk. Jam masuk ${minutesToClock(start)}.`}
    >
      <div className="pt-6 pl-9">
        <div className="relative" style={{ height: CHART_HEIGHT }}>
          <Grid ticks={ticks} />
          <ul className="absolute inset-0 flex items-end">
            {bins.map(({ from, count, isLate }, index) => (
              <li
                key={from}
                className={`group relative flex h-full flex-1 flex-col justify-end px-px ${
                  from === 0 ? "border-l-2 border-dashed border-content/50" : ""
                }`}
              >
                {from === 0 && (
                  <span className="absolute bottom-full left-0 -translate-x-1/2 pb-1 text-[13px] font-semibold whitespace-nowrap">
                    Jam masuk
                  </span>
                )}
                <span
                  style={{
                    height: `${(count / max) * 100}%`,
                    animationDelay: `${index * 25}ms`,
                  }}
                  className={`mx-px origin-bottom animate-build rounded-t-[4px] transition group-hover:brightness-110 ${
                    isLate ? "bg-chart-late" : "bg-primary"
                  }`}
                />
                <Tip align={(index + 0.5) / bins.length}>
                  <b className="block">{title(index)}</b>
                  {count} kali absen{isLate ? ", terlambat" : ""}
                </Tip>
                <span className="sr-only">
                  {`${title(index)}: ${count} kali absen`}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div aria-hidden="true" className="relative h-6">
          {bins.map(
            ({ from, size }, index) =>
              index % 2 === 0 &&
              index > 0 && (
                <span
                  key={from}
                  style={{ left: `${(index / bins.length) * 100}%` }}
                  // Di layar kecil cukup setengahnya supaya tidak bertabrakan.
                  className={`absolute top-2 -translate-x-1/2 text-xs text-muted ${
                    (from / size) % 4 === 0 ? "" : "hidden sm:block"
                  }`}
                >
                  {minutesToClock(start + from)}
                </span>
              ),
          )}
        </div>
      </div>
    </ChartPanel>
  );
}
