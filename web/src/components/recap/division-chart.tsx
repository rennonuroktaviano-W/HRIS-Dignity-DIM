import type { RecapStats } from "@/lib/server/admin/recap-stats";
import { ChartPanel } from "./chart-parts";

const MAX_SHOWN = 8;

/** Persentase tepat waktu setiap divisi, dari yang terbaik. */
export function DivisionChart({ divisions }: Pick<RecapStats, "divisions">) {
  const hidden = divisions.length - MAX_SHOWN;
  return (
    <ChartPanel
      title="Tepat waktu per divisi"
      about="Dari semua hari hadir di divisi itu"
    >
      <ul className="grid gap-3.5">
        {divisions
          .slice(0, MAX_SHOWN)
          .map(({ name, members, late, rate }, index) => (
            <li key={name} className="grid gap-1.5">
              <span className="flex items-baseline justify-between gap-3 text-[15px]">
                <span className="min-w-0 truncate">
                  <b className="font-semibold">{name}</b>
                  <span className="text-[13px] text-muted">
                    {" "}
                    {members} orang, {late} kali terlambat
                  </span>
                </span>
                <b className="font-display text-[19px]">{rate}%</b>
              </span>
              <span
                aria-hidden="true"
                className="block h-3 overflow-hidden rounded-full bg-tint"
              >
                <span
                  style={{
                    width: `${rate}%`,
                    animationDelay: `${index * 60}ms`,
                  }}
                  className="block h-full animate-fill rounded-full bg-primary"
                />
              </span>
            </li>
          ))}
      </ul>
      {hidden > 0 && (
        <p className="text-[13px] text-muted">
          {hidden} divisi lain ada di file PDF.
        </p>
      )}
    </ChartPanel>
  );
}
