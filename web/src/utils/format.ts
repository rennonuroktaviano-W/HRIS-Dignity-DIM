/** Tanggal YYYY-MM-DD menjadi teks, misalnya Senin, 28 Desember 2026. */
export function longDate(date: string, withDay = false): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withDay && { weekday: "long" }),
    timeZone: "UTC",
  });
}

/** Tanggal pendek, misalnya 28 Des. */
export function shortDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/** Bulan YYYY-MM menjadi teks, misalnya Desember 2026. */
export function longMonth(month: string): string {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Jam dari waktu setempat YYYY-MM-DDTHH:MM:SS. */
export function clock(local: string, withSeconds = false): string {
  return local.slice(11, withSeconds ? 19 : 16).replaceAll(":", ".");
}

export function dateTime(local: string): string {
  return `${longDate(local.slice(0, 10))}, ${clock(local)}`;
}

export function dateRange(start: string, end: string): string {
  return start === end
    ? longDate(start)
    : `${longDate(start)} sampai ${longDate(end)}`;
}

export const rupiah = (value: number) => `Rp${value.toLocaleString("id-ID")}`;

/** Angka dengan satuannya, misalnya 12 polis. */
export const measured = (value: number, unit: string) =>
  unit.toLowerCase() === "rupiah"
    ? rupiah(value)
    : `${value.toLocaleString("id-ID")} ${unit}`.trim();

/** Angka Romawi untuk nomor bab. */
export function roman(value: number): string {
  const digits: [number, string][] = [
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ];
  const [size, letter] = digits.find(([size]) => value >= size) ?? [0, ""];
  return letter && letter + roman(value - size);
}

export function fileSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;
}

export function meters(value: number): string {
  return value < 1000
    ? `${Math.round(value)} meter`
    : `${(value / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} km`;
}
