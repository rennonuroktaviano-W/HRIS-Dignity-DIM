import "server-only";
import { THEME_NAMES } from "@/utils/themes";
import { choice, invalid } from "./api";

const TIMEZONES = ["Asia/Jakarta", "Asia/Makassar", "Asia/Jayapura"] as const;

function readTime(value: unknown, message: string): string {
  if (typeof value !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw invalid(message);
  }
  return value;
}

export function readWorkHours(form: FormData) {
  const workStart = readTime(form.get("workStart"), "Isi jam masuk");
  const workEnd = readTime(form.get("workEnd"), "Isi jam pulang");
  if (workEnd <= workStart) throw invalid("Jam pulang harus setelah jam masuk");
  return { workStart, workEnd };
}

/** Warna aplikasi perusahaan. */
export const readTheme = (form: FormData) =>
  choice(form.get("theme"), THEME_NAMES, "Pilih warna aplikasi");

export const readTimezone = (form: FormData) =>
  choice(form.get("timezone"), TIMEZONES, "Pilih zona waktu");
