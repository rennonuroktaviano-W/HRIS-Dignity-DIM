/** Tanggal selalu berupa teks YYYY-MM-DD, supaya zona waktu tidak menggeser. */
const DAY = 86_400_000;
const parse = (date: string) => new Date(`${date}T00:00:00Z`);
const format = (date: Date) => date.toISOString().slice(0, 10);

export const addDays = (date: string, days: number) =>
  format(new Date(parse(date).getTime() + days * DAY));

/** Tanggal 31 menjadi tanggal terakhir kalau bulannya lebih pendek. */
export function addMonths(date: string, months: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const last = new Date(Date.UTC(year, month + months, 0));
  last.setUTCDate(Math.min(day, last.getUTCDate()));
  return format(last);
}

export function clampDate(date: string, min?: string, max?: string): string {
  if (min && date < min) return min;
  return max && date > max ? max : date;
}

/** Urutan hari dalam minggu, 0 untuk Senin. */
export const weekday = (date: string) => (parse(date).getUTCDay() + 6) % 7;

/** Enam minggu yang memuat bulan dari tanggal ini, mulai Senin. */
export function monthGrid(date: string): string[] {
  const first = `${date.slice(0, 7)}-01`;
  const start = addDays(first, -weekday(first));
  return Array.from({ length: 42 }, (_, index) => addDays(start, index));
}

/** Hari ini menurut perangkat pengguna. */
export function localToday(): string {
  const now = new Date();
  return format(new Date(now.getTime() - now.getTimezoneOffset() * 60_000));
}
