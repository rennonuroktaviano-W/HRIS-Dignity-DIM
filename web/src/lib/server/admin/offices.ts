import "server-only";
import type { Office } from "@/types/admin";
import { ApiError, invalid, number, text } from "../api";
import type { CurrentUser } from "../auth";
import { execute, isDuplicate, query } from "../db";

const MIN_RADIUS = 20;
const MAX_RADIUS = 5000;

export function listOffices(user: CurrentUser): Promise<Office[]> {
  return query<Office>(
    `SELECT o.id, o.name, o.latitude, o.longitude, o.radius_m AS radius,
            (SELECT COUNT(*) FROM employees e
             WHERE e.office_id = o.id AND e.is_active) AS employees
     FROM offices o WHERE o.company_id = ? AND o.is_active ORDER BY o.id`,
    [user.companyId],
  );
}

/** Koordinat seperti yang disalin dari Google Maps: -6.200000, 106.816666 */
function readCoordinates(value: unknown) {
  const [, latitude, longitude] =
    (typeof value === "string" ? value : "").match(
      /^\s*\(?\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*\)?\s*$/,
    ) ?? [];
  const message = "Tulis koordinat seperti ini: -6.200000, 106.816666";
  return {
    latitude: number(latitude, message, -90, 90),
    longitude: number(longitude, message, -180, 180),
  };
}

export async function saveOffice(
  user: CurrentUser,
  id: number | null,
  form: FormData,
): Promise<number> {
  const name = text(form.get("name"), "Isi nama kantor", 100);
  const { latitude, longitude } = readCoordinates(form.get("coordinates"));
  const message = `Isi jarak ${MIN_RADIUS} sampai ${MAX_RADIUS} meter`;
  const radius = number(form.get("radius"), message, MIN_RADIUS, MAX_RADIUS);
  if (!Number.isInteger(radius)) throw invalid(message);
  try {
    if (id === null) {
      const { insertId } = await execute(
        `INSERT INTO offices (company_id, name, latitude, longitude, radius_m)
         VALUES (?, ?, ?, ?, ?)`,
        [user.companyId, name, latitude, longitude, radius],
      );
      return insertId;
    }
    const { affectedRows } = await execute(
      `UPDATE offices SET name = ?, latitude = ?, longitude = ?, radius_m = ?
       WHERE id = ? AND company_id = ? AND is_active`,
      [name, latitude, longitude, radius, id, user.companyId],
    );
    if (affectedRows === 0) {
      throw new ApiError(404, "not_found", "Kantor tidak ditemukan.");
    }
    return id;
  } catch (error) {
    if (isDuplicate(error)) throw invalid("Nama kantor itu sudah ada");
    throw error;
  }
}
