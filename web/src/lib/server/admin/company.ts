import "server-only";
import { invalid, text } from "../api";
import type { CurrentUser } from "../auth";
import { execute, isDuplicate, query, transaction } from "../db";
import { readTheme, readTimezone, readWorkHours } from "../schedule";
import { addDays, isDate, localDate } from "../time";
import { removeUpload, saveUpload } from "../uploads";

const MAX_HOLIDAY_DAYS = 31;

const optional = (value: unknown, max: number) =>
  typeof value === "string" && value.trim() ? text(value, "", max) : null;

function readTaxId(value: unknown): string | null {
  const digits = optional(value, 30)?.replace(/[\s.-]/g, "");
  if (!digits) return null;
  if (!/^(\d{15}|\d{16})$/.test(digits)) {
    throw invalid("NPWP harus 15 atau 16 angka");
  }
  return digits;
}

function readPhone(value: unknown): string | null {
  const phone = optional(value, 30);
  if (phone && !/^\+?[\d\s()-]{6,}$/.test(phone)) {
    throw invalid("Nomor telepon hanya memakai angka");
  }
  return phone;
}

function readEmail(value: unknown): string | null {
  const email = optional(value, 150);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw invalid("Alamat email salah");
  }
  return email;
}

/** Alamat web boleh ditulis tanpa https. */
function readWebsite(value: unknown): string | null {
  const input = optional(value, 190);
  if (!input) return null;
  const address = /^[a-z][a-z\d+.-]*:/i.test(input) ? input : `https://${input}`;
  const url = URL.canParse(address) ? new URL(address) : null;
  if (!url || !/^https?:$/.test(url.protocol) || !url.hostname.includes(".")) {
    throw invalid("Alamat website salah. Contoh: perusahaan.co.id");
  }
  return address;
}

export async function saveProfile(user: CurrentUser, form: FormData) {
  await execute(
    `UPDATE companies SET name = ?, industry = ?, tax_id = ?, phone = ?,
       email = ?, website = ?, address = ? WHERE id = ?`,
    [
      text(form.get("name"), "Isi nama perusahaan", 150),
      optional(form.get("industry"), 100),
      readTaxId(form.get("taxId")),
      readPhone(form.get("phone")),
      readEmail(form.get("email")),
      readWebsite(form.get("website")),
      optional(form.get("address"), 500),
      user.companyId,
    ],
  );
}

/** Mengganti logo. Tanpa file berarti logonya dihapus. */
export async function saveLogo(user: CurrentUser, file: unknown) {
  if (file !== null && !(file instanceof File)) throw invalid("Pilih foto logo");
  const path = file && (await saveUpload(file, "logo"));
  try {
    const old = await transaction(async (db) => {
      const [company] = await query<{ path: string | null }>(
        "SELECT logo_path AS path FROM companies WHERE id = ? FOR UPDATE",
        [user.companyId],
        db,
      );
      await execute(
        "UPDATE companies SET logo_path = ? WHERE id = ?",
        [path, user.companyId],
        db,
      );
      return company.path;
    });
    if (old) await discard(old);
  } catch (error) {
    if (path) await discard(path);
    throw error;
  }
}

export async function saveTheme(user: CurrentUser, form: FormData) {
  await execute("UPDATE companies SET theme = ? WHERE id = ?", [
    readTheme(form),
    user.companyId,
  ]);
}

const discard = (path: string) =>
  removeUpload(path).catch((error) =>
    console.error("Logo lama belum terhapus", error),
  );

export async function saveSchedule(user: CurrentUser, form: FormData) {
  const { workStart, workEnd } = readWorkHours(form);
  await execute(
    `UPDATE companies SET work_start = ?, work_end = ?, timezone = ?
     WHERE id = ?`,
    [workStart, workEnd, readTimezone(form), user.companyId],
  );
}

/** Tahun ini dan tahun depan menurut jam perusahaan. */
export function holidayYears(user: CurrentUser): [number, number] {
  const year = Number(localDate(new Date(), user.timezone).slice(0, 4));
  return [year, year + 1];
}

/** Menambah satu hari libur, atau beberapa hari berurutan. */
export async function addHolidays(user: CurrentUser, form: FormData) {
  const name = text(form.get("name"), "Isi nama hari libur", 100);
  const start = form.get("start");
  const end = form.get("end") || start;
  if (!isDate(start)) throw invalid("Isi tanggal libur");
  if (!isDate(end) || end < start) {
    throw invalid("Tanggal selesai harus setelah tanggal mulai");
  }
  const [firstYear, lastYear] = holidayYears(user);
  if (start < `${firstYear}-01-01` || end > `${lastYear}-12-31`) {
    throw invalid(`Isi tanggal di tahun ${firstYear} atau ${lastYear}`);
  }
  if (end >= addDays(start, MAX_HOLIDAY_DAYS)) {
    throw invalid(`Paling lama ${MAX_HOLIDAY_DAYS} hari sekali isi`);
  }
  try {
    await transaction(async (db) => {
      for (let day = start; day <= end; day = addDays(day, 1)) {
        await execute(
          "INSERT INTO holidays (company_id, holiday_on, name) VALUES (?, ?, ?)",
          [user.companyId, day, name],
          db,
        );
      }
    });
  } catch (error) {
    if (isDuplicate(error)) throw invalid("Tanggal itu sudah tercatat libur");
    throw error;
  }
}

export async function removeHoliday(user: CurrentUser, date: unknown) {
  if (!isDate(date)) throw invalid("Tanggal salah");
  await execute(
    "DELETE FROM holidays WHERE company_id = ? AND holiday_on = ?",
    [user.companyId, date],
  );
}
