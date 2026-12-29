/** Komponen penambah atau pengurang gaji. */
export type PayComponent = { name: string; amount: number };

/** Isi slip gaji satu karyawan di satu periode. */
export type Payroll = {
  bank: string;
  account: string;
  salary: number;
  additions: PayComponent[];
  deductions: PayComponent[];
};

/** Batas satu nominal, dalam rupiah. */
export const MAX_AMOUNT = 1_000_000_000;
export const MAX_COMPONENTS = 20;

const FIRST_DAY = 21;
const LAST_DAY = 20;

const sum = (items: PayComponent[]) =>
  items.reduce((total, { amount }) => total + amount, 0);

/** THP = gaji saat ini + penambah - pengurang. */
export function payTotals({ salary, additions, deductions }: Payroll) {
  const added = sum(additions);
  const deducted = sum(deductions);
  return { added, deducted, takeHome: salary + added - deducted };
}

/** Periode gaji YYYY-MM berjalan dari tanggal 21 bulan sebelumnya. */
export function payRange(period: string) {
  const start = new Date(`${period}-01T00:00:00Z`);
  start.setUTCMonth(start.getUTCMonth() - 1, FIRST_DAY);
  return {
    start: start.toISOString().slice(0, 10),
    end: `${period}-${LAST_DAY}`,
  };
}

const day = (date: string, withYear: boolean) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    ...(withYear && { year: "numeric" }),
    timeZone: "UTC",
  });

/** Misalnya 21 Nov sampai 20 Des 2026. */
export function payPeriod(period: string): string {
  const { start, end } = payRange(period);
  const isSameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${day(start, !isSameYear)} sampai ${day(end, true)}`;
}

export const amountText = (value: number) => value.toLocaleString("id-ID");

/** Angka dari isian yang memakai titik ribuan. */
export const amountOf = (text: string) => Number(text.replace(/\D/g, ""));
