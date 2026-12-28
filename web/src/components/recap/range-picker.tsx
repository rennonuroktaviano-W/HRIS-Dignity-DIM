import Form from "next/form";
import { DateField } from "@/components/ui/date-field";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { buttons, panel } from "@/components/ui/styles";
import {
  isSameRange,
  monthRange,
  rangeQuery,
  yearRange,
  type DateRange,
} from "@/utils/date-range";
import { longMonth } from "@/utils/format";

const pill =
  "inline-flex h-11 shrink-0 items-center rounded-full px-4 text-[15px] transition";

/** Memilih setahun, satu bulan, atau tanggal berapa sampai tanggal berapa. */
export function RangePicker({
  path,
  range,
  today,
  since,
}: {
  path: string;
  range: DateRange;
  today: string;
  /** Hari pertama yang punya data. */
  since: string;
}) {
  const year = Number(range.to.slice(0, 4));
  const link = (next: DateRange) => `${path}?${rangeQuery(next)}`;
  const choices = [
    {
      label: "Setahun",
      title: `Setahun ${year}`,
      next: yearRange(year, today),
    },
    ...Array.from({ length: 12 }, (_, index) => {
      const month = `${year}-${String(index + 1).padStart(2, "0")}`;
      return {
        label: longMonth(month).slice(0, 3),
        title: longMonth(month),
        next: monthRange(month, today),
      };
    }),
  ];
  return (
    <section
      aria-label="Pilih waktu"
      className={`${panel} grid grid-cols-[minmax(0,1fr)] gap-4`}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex items-center gap-1">
          <YearLink
            label={`Tahun ${year - 1}`}
            href={
              year > Number(since.slice(0, 4))
                ? link(yearRange(year - 1, today))
                : null
            }
          />
          <b className="min-w-16 text-center font-display text-[21px]">
            {year}
          </b>
          <YearLink
            label={`Tahun ${year + 1}`}
            href={
              year < Number(today.slice(0, 4))
                ? link(yearRange(year + 1, today))
                : null
            }
            isNext
          />
        </div>
        <nav
          aria-label="Bulan"
          className="-mx-5 flex min-w-0 gap-1 thin-scroll overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {choices.map(({ label, title, next }) => {
            if (next.from > today) {
              return (
                <span key={label} className={`${pill} text-muted opacity-45`}>
                  {label}
                </span>
              );
            }
            const isActive = isSameRange(next, range);
            return (
              <Link
                key={label}
                href={link(next)}
                motion="none"
                aria-label={title}
                aria-current={isActive ? "true" : undefined}
                className={`${pill} ${
                  isActive
                    ? "animate-pill bg-highlight font-bold"
                    : "font-semibold text-muted hover:bg-tint"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
      <Form action={path} className="flex flex-wrap items-center gap-2.5">
        <DateField
          key={`dari-${range.from}`}
          label="Dari tanggal"
          name="dari"
          defaultValue={range.from}
          max={today}
          required
          isCompact
        />
        <span className="text-[15px] text-muted">sampai</span>
        <DateField
          key={`sampai-${range.to}`}
          label="Sampai tanggal"
          name="sampai"
          defaultValue={range.to}
          max={today}
          required
          isCompact
        />
        <button type="submit" className={buttons.primary}>
          Tampilkan
        </button>
      </Form>
    </section>
  );
}

function YearLink({
  label,
  href,
  isNext = false,
}: {
  label: string;
  /** Kosong kalau tidak ada datanya. */
  href: string | null;
  isNext?: boolean;
}) {
  const className = `grid size-11 place-items-center rounded-full ${isNext ? "rotate-180" : ""}`;
  return href ? (
    <Link
      href={href}
      motion="none"
      aria-label={label}
      className={`${className} bg-surface transition hover:bg-tint`}
    >
      <Icon name="back" size={18} />
    </Link>
  ) : (
    <span aria-hidden="true" className={`${className} opacity-30`}>
      <Icon name="back" size={18} />
    </span>
  );
}
