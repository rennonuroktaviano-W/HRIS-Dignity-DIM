import type { Tone } from "@/components/ui/tag";
import type {
  FacilityCategory,
  FacilityCondition,
  LoanStatus,
} from "@/types/facility";

export const CATEGORIES: Record<FacilityCategory, string> = {
  electronic: "Elektronik",
  vehicle: "Kendaraan",
  room: "Ruangan",
  equipment: "Perlengkapan",
  other: "Lainnya",
};

export const CONDITIONS: Record<
  FacilityCondition,
  { label: string; tone: Tone }
> = {
  good: { label: "Baik", tone: "success" },
  service: { label: "Perlu servis", tone: "warning" },
  broken: { label: "Rusak", tone: "danger" },
};

export const LOAN: Record<LoanStatus | "late", { label: string; tone: Tone }> =
  {
    pending: { label: "Menunggu", tone: "warning" },
    approved: { label: "Disetujui", tone: "info" },
    borrowed: { label: "Dipinjam", tone: "brand" },
    late: { label: "Terlambat", tone: "danger" },
    returned: { label: "Dikembalikan", tone: "success" },
    rejected: { label: "Ditolak", tone: "neutral" },
    cancelled: { label: "Dibatalkan", tone: "neutral" },
  };

export type FacilityIcon =
  | "laptop"
  | "camera"
  | "projector"
  | "car"
  | "door"
  | "box";

/** Gambar barang, dikenali dari namanya lalu dari kategorinya. */
export function facilityIcon(
  name: string,
  category: FacilityCategory,
): FacilityIcon {
  if (category === "vehicle") return "car";
  if (category === "room") return "door";
  if (/laptop|notebook|macbook|komputer/i.test(name)) return "laptop";
  if (/kamera|camera/i.test(name)) return "camera";
  if (/proyektor|projector/i.test(name)) return "projector";
  return "box";
}

export const MAX_STOCK = 1000;

/** Selisih hari antara dua tanggal YYYY-MM-DD. */
export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
