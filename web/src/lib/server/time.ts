import "server-only";

const DAY = 86_400_000;

/** Waktu setempat tanpa zona, misalnya 2026-12-28T07:52:00. */
export function toLocal(date: Date, timeZone: string): string {
  return date
    .toLocaleString("sv-SE", { timeZone, hourCycle: "h23" })
    .replace(" ", "T");
}

export function localDate(date: Date, timeZone: string): string {
  return toLocal(date, timeZone).slice(0, 10);
}

/** Kebalikan dari `toLocal`: waktu setempat menjadi waktu UTC. */
export function fromLocal(local: string, timeZone: string): Date {
  const asUtc = Date.parse(`${local}Z`);
  const offset = Date.parse(`${toLocal(new Date(asUtc), timeZone)}Z`) - asUtc;
  return new Date(asUtc - offset);
}

const parse = (date: string) => Date.parse(`${date}T00:00:00Z`);

export function isDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(parse(value)) &&
    new Date(parse(value)).toISOString().startsWith(value)
  );
}

export function addDays(date: string, days: number): string {
  return new Date(parse(date) + days * DAY).toISOString().slice(0, 10);
}

export function isWeekend(date: string): boolean {
  const day = new Date(parse(date)).getUTCDay();
  return day === 0 || day === 6;
}

/** Tanggal kerja di antara dua tanggal, tanpa akhir pekan dan hari libur. */
export function workdays(
  start: string,
  end: string,
  holidays: ReadonlySet<string>,
): string[] {
  const days: string[] = [];
  for (let day = start; day <= end; day = addDays(day, 1)) {
    if (!isWeekend(day) && !holidays.has(day)) days.push(day);
  }
  return days;
}
