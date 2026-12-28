/** Menit sejak tengah malam dari HH:MM. */
export const toMinutes = (time: string) =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/** Menit sejak tengah malam menjadi jam, misalnya 08.05. */
export function minutesToClock(minutes: number): string {
  const rounded = Math.round(minutes);
  return [Math.floor(rounded / 60), rounded % 60]
    .map((part) => String(part).padStart(2, "0"))
    .join(".");
}

/** Lama waktu, misalnya 1 jam 5 menit. */
export function duration(minutes: number): string {
  const rounded = Math.round(minutes);
  const hours = Math.floor(rounded / 60);
  const rest = rounded % 60;
  if (hours === 0) return `${rest} menit`;
  return rest === 0 ? `${hours} jam` : `${hours} jam ${rest} menit`;
}

/** Hitungan satu hari kerja, semuanya dalam menit. */
export type Punctuality = {
  start: number;
  end: number;
  /** Terlambat kalau positif, datang lebih awal kalau negatif. */
  late: number | null;
  /** Pulang sebelum waktunya. */
  leftEarly: number;
  worked: number | null;
};

/** Jam absen berupa waktu setempat, jadwalnya HH:MM. */
export function punctuality(day: {
  checkIn: string | null;
  checkOut: string | null;
  workStart: string;
  workEnd: string;
}): Punctuality {
  const start = toMinutes(day.workStart);
  const end = toMinutes(day.workEnd);
  const arrived = day.checkIn && toMinutes(day.checkIn.slice(11));
  const left = day.checkOut && toMinutes(day.checkOut.slice(11));
  const isIn = typeof arrived === "number";
  const isOut = typeof left === "number";
  return {
    start,
    end,
    late: isIn ? arrived - start : null,
    leftEarly: isOut ? Math.max(0, end - left) : 0,
    worked: isIn && isOut ? Math.max(0, left - arrived) : null,
  };
}

/** Misalnya "Terlambat 12 menit" atau "Tepat waktu". */
export const arrivalLabel = (
  status: "present" | "late",
  late: number | null,
) =>
  status === "present"
    ? "Tepat waktu"
    : `Terlambat ${duration(Math.max(1, late ?? 1))}`;
