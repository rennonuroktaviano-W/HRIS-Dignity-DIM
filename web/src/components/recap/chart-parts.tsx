import type { ReactNode } from "react";
import { heading, panel } from "@/components/ui/styles";
import { KINDS } from "./labels";

export const CHART_HEIGHT = 200;

/** Bingkai grafik dengan judul dan penjelasan singkat. */
export const ChartPanel = ({
  title,
  about,
  children,
  className = "",
}: {
  title: string;
  about: string;
  children: ReactNode;
  className?: string;
}) => (
  <section
    className={`${panel} grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4 ${className}`}
  >
    <div>
      <h2 className={heading}>{title}</h2>
      <p className="text-[15px] text-muted">{about}</p>
    </div>
    {children}
  </section>
);

/** Garis bantu mendatar dengan angkanya di kiri. */
export const Grid = ({ ticks }: { ticks: number[] }) => (
  <div aria-hidden="true" className="absolute inset-0">
    {ticks.map((tick) => (
      <div
        key={tick}
        style={{ bottom: `${(tick / ticks.at(-1)!) * 100}%` }}
        className="absolute inset-x-0 border-t border-line"
      >
        <span className="absolute right-full -translate-y-1/2 pr-2 text-xs text-muted tabular-nums">
          {tick}
        </span>
      </div>
    ))}
  </div>
);

/** Keterangan yang muncul saat batangnya disorot. */
export const Tip = ({
  children,
  align,
}: {
  children: ReactNode;
  /** Letak batang dari 0 sampai 1, supaya kotaknya tidak keluar layar. */
  align: number;
}) => (
  <span
    className={`pointer-events-none absolute bottom-full z-10 mb-2 floating hidden w-max max-w-56 rounded-[16px] px-3.5 py-2.5 text-[13px] text-content group-hover:block ${
      align < 0.25
        ? "left-0"
        : align > 0.75
          ? "right-0"
          : "left-1/2 -translate-x-1/2"
    }`}
  >
    {children}
  </span>
);

export const Legend = () => (
  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
    {KINDS.map(({ key, label, fill }) => (
      <li key={key} className="flex items-center gap-1.5">
        <span aria-hidden="true" className={`size-2.5 rounded-full ${fill}`} />
        {label}
      </li>
    ))}
  </ul>
);
