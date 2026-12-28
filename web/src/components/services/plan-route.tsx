import { Icon, type IconName } from "@/components/ui/icon";
import { Tag } from "@/components/ui/tag";
import type { findPlanDay } from "@/lib/server/admin/plans";
import { PLAN_CATEGORIES, type PlanCategory } from "@/types/services";
import { clock } from "@/utils/format";
import { Attachments } from "./attachments";

type Stop = NonNullable<Awaited<ReturnType<typeof findPlanDay>>>["stops"][number];

const ICONS: Record<PlanCategory, IconName> = {
  visit: "pin",
  meeting: "users",
  task: "briefcase",
  other: "document",
};

/** Plan satu hari sebagai rute dari atas ke bawah. */
export function PlanRoute({ stops }: { stops: Stop[] }) {
  return (
    <ol className="stagger">
      {stops.map((stop, index) => {
        const isDone = stop.status === "done";
        return (
          <li key={stop.id} className="flex gap-4 sm:gap-5">
            <div className="flex w-12 shrink-0 flex-col items-center">
              <span
                className={`grid size-12 place-items-center rounded-full font-display text-xl font-bold ${isDone ? "bg-deep text-highlight" : "bg-highlight"}`}
              >
                {isDone ? <Icon name="check" /> : index + 1}
              </span>
              {index < stops.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`my-1.5 flex-1 border-l-3 ${isDone ? "border-deep" : "border-dashed border-line"}`}
                />
              )}
            </div>
            <div className="mb-5 grid min-w-0 flex-1 gap-3 rounded-[24px] bg-field p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[13px] text-muted">
                    <Icon name={ICONS[stop.category]} size={16} />
                    {PLAN_CATEGORIES[stop.category]}
                    {stop.time && `, ${stop.time.replace(":", ".")}`}
                  </p>
                  <h2 className="font-display text-[21px] leading-7 font-bold wrap-break-word">
                    {stop.title}
                  </h2>
                </div>
                {isDone && (
                  <Tag tone="success">
                    {stop.finishedAt
                      ? `Selesai ${clock(stop.finishedAt)}`
                      : "Selesai"}
                  </Tag>
                )}
              </div>
              {stop.place && (
                <a
                  href={`https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: stop.place })}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-fit items-center gap-1.5 text-[15px] font-semibold text-primary hover:underline"
                >
                  <Icon name="pin" size={18} />
                  <span className="min-w-0 wrap-break-word">{stop.place}</span>
                </a>
              )}
              {stop.note && (
                <p className="text-[15px] leading-6 wrap-break-word whitespace-pre-line">
                  {stop.note}
                </p>
              )}
              {stop.result && (
                <p className="rounded-2xl bg-highlight-soft px-4 py-3 text-[15px] leading-6 wrap-break-word whitespace-pre-line">
                  <b className="block text-[13px]">Hasilnya</b>
                  {stop.result}
                </p>
              )}
              <Attachments files={stop.files} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
