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
