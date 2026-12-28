import "server-only";
import { ApiError } from "../api";

const MAX_ID = 4_294_967_295;

/** ID dari alamat halaman, atau null kalau bukan angka yang sah. */
export function parseId(value: unknown): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= MAX_ID ? id : null;
}

/** ID dari browser. Tipe di TypeScript tidak menjamin isinya. */
export function readId(value: unknown): number {
  const id = typeof value === "number" ? parseId(value) : null;
  if (id === null) throw new ApiError(404, "not_found", "Data tidak ditemukan.");
  return id;
}

/** ID dari alamat API. */
export const readPathId = (value: string) => readId(Number(value));
