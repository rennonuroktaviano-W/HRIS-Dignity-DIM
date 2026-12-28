import type { RecapStats, TrendBar } from "@/lib/server/admin/recap-stats";
import { ticksFor } from "@/utils/ticks";
import { CHART_HEIGHT, ChartPanel, Grid, Legend, Tip } from "./chart-parts";
import { KINDS } from "./labels";

const totalOf = (bar: TrendBar) =>
  KINDS.reduce((total, { key }) => total + bar[key], 0);

/** Kehadiran dari waktu ke waktu, satu batang per hari, minggu, atau bulan. */
export function TrendChart({
  trend,
  trendUnit,
}: Pick<RecapStats, "trend" | "trendUnit">) {
  const ticks = ticksFor(Math.max(1, ...trend.map(totalOf)));
  const max = ticks.at(-1)!;
  // Di rentang panjang, tidak semua batang muat diberi tulisan di HP.
  const every = Math.ceil(trend.length / 12);
  return (
    <ChartPanel
      title={`Kehadiran per ${trendUnit}`}
      about={
        trendUnit === "hari"
          ? "Jumlah karyawan di setiap hari kerja"
          : `Jumlah hari karyawan di setiap ${trendUnit}`
      }
    >
      <Legend />
      <div className="pt-2 pl-9">
        <div className="relative" style={{ height: CHART_HEIGHT }}>
          <Grid ticks={ticks} />
          <ul className="absolute inset-0 flex items-end gap-1 sm:gap-1.5">
            {trend.map((bar, index) => (
              <li
                key={bar.key}
                className="group relative flex h-full min-w-0 flex-1 flex-col justify-end"
              >
                <span
                  style={{
                    height: `${(totalOf(bar) / max) * 100}%`,
                    animationDelay: `${index * 18}ms`,
                  }}
                  className="mx-auto flex w-full max-w-9 origin-bottom animate-build flex-col-reverse gap-0.5 overflow-hidden rounded-t-[4px] transition group-hover:brightness-110"
                >
                  {KINDS.map(
                    ({ key, fill }) =>
                      bar[key] > 0 && (
                        <span
                          key={key}
                          style={{ flexGrow: bar[key] }}
                          className={fill}
                        />
                      ),
                  )}
                </span>
                <Tip align={(index + 0.5) / trend.length}>
                  <b className="block">{bar.title}</b>
                  {KINDS.map(({ key, label }) => (
                    <span key={key} className="flex justify-between gap-5">
                      {label} <b>{bar[key]}</b>
                    </span>
                  ))}
                </Tip>
                <span className="sr-only">
                  {`${bar.title}: ${KINDS.map(({ key, label }) => `${label.toLowerCase()} ${bar[key]}`).join(", ")}`}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div aria-hidden="true" className="flex gap-1 pt-2 sm:gap-1.5">
          {trend.map((bar, index) => (
            <span
              key={bar.key}
              className="flex min-w-0 flex-1 justify-center text-xs whitespace-nowrap text-muted"
            >
              <span className={index % every ? "opacity-0 lg:opacity-100" : ""}>
                {trend.length > 14 && trendUnit !== "hari" && index % every
                  ? ""
                  : bar.label}
              </span>
            </span>
          ))}
        </div>
      </div>
    </ChartPanel>
  );
}
