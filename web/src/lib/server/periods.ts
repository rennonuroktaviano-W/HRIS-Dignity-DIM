import "server-only";
import { invalid } from "./api";
import type { CurrentUser } from "./auth";
import { localDate } from "./time";

export function addPeriods(period: string, months: number): string {
  const date = new Date(`${period}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().slice(0, 7);
}

/** Bulan YYYY-MM yang bisa dipilih HR, dari yang terbaru. */
export function periodOptions(user: CurrentUser): string[] {
  const current = localDate(new Date(), user.timezone).slice(0, 7);
  return Array.from({ length: 13 }, (_, index) => addPeriods(current, 1 - index));
}

/** Bulan dari alamat halaman. Bawaannya bulan ini. */
export function pickPeriod(user: CurrentUser, value: unknown): string {
  const options = periodOptions(user);
  return options.find((period) => period === value) ?? options[1];
}

/** Bulan dari formulir, yang harus benar. */
export function readPeriod(user: CurrentUser, value: unknown): string {
  const period = periodOptions(user).find((option) => option === value);
  if (!period) throw invalid("Bulan tidak dikenal");
  return period;
}
