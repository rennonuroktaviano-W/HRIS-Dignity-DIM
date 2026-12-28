import { addDays, addMonths } from "./calendar";
import { longDate, longMonth } from "./format";

const lastOf = (month: string) => addDays(addMonths(`${month}-01`, 1), -1);

const sooner = (a: string, b: string) => (a < b ? a : b);

export type DateRange = { from: string; to: string };

/** Satu bulan penuh, atau sampai hari ini kalau bulannya sedang berjalan. */
export const monthRange = (month: string, today: string): DateRange => ({
  from: `${month}-01`,
  to: sooner(lastOf(month), today),
});

export const yearRange = (year: number, today: string): DateRange => ({
  from: `${year}-01-01`,
  to: sooner(`${year}-12-31`, today),
});

export const isSameRange = (a: DateRange, b: DateRange) =>
  a.from === b.from && a.to === b.to;

/** Misalnya "Desember 2026", "Tahun 2026", atau tanggal awal dan akhirnya. */
export function rangeLabel({ from, to }: DateRange): string {
  if (from === to) return longDate(from);
  const month = from.slice(0, 7);
  if (from.endsWith("-01") && to === lastOf(month)) return longMonth(month);
  const year = from.slice(0, 4);
  if (from === `${year}-01-01` && to === `${year}-12-31`)
    return `Tahun ${year}`;
  return `${longDate(from)} sampai ${longDate(to)}`;
}

export const rangeQuery = ({ from, to }: DateRange) =>
  `dari=${from}&sampai=${to}`;
