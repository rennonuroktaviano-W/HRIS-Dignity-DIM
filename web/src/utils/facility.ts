import type { Tone } from "@/components/ui/tag";
import type {
  FacilityCategory,
  FacilityCondition,
  LoanStatus,
} from "@/types/facility";
import type { Field } from "./employee-record";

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

/** Isian data barang selain nama dan kategorinya. */
export const ITEM_FIELDS: Field[] = [
  { name: "brand", label: "Merek", kind: "text", max: 60 },
  { name: "model", label: "Tipe atau model", kind: "text", max: 100 },
  { name: "location", label: "Lokasi simpan", kind: "text", max: 100 },
  { name: "specification", label: "Spesifikasi", kind: "text", max: 500 },
];

export const PURCHASE_FIELDS: Field[] = [
  { name: "purchased_on", label: "Tanggal beli", kind: "date", isPast: true },
  { name: "price", label: "Harga beli per unit (Rp)", kind: "money" },
  { name: "vendor", label: "Toko atau vendor", kind: "text", max: 100 },
  { name: "warranty_until", label: "Garansi sampai", kind: "date" },
  { name: "accessories", label: "Kelengkapan", hint: "Misalnya charger, tas, dan mouse.", kind: "text", max: 300 },
  { name: "note", label: "Catatan", kind: "text", max: 500 },
];

/** Isian satu unit. Ruangan tidak punya serial number dan warna. */
export const unitFields = (category: FacilityCategory): Field[] => {
  const isRequired = category !== "room";
  return [
    { name: "unit_number", label: "No. barang", kind: "text", max: 60, isRequired: true },
    { name: "serial_number", label: "Serial number", kind: "text", max: 100, isRequired },
    { name: "color", label: "Warna", kind: "text", max: 40, isRequired },
    {
      name: "unit_condition",
      label: "Kondisi",
      kind: "choice",
      options: Object.fromEntries(
        Object.entries(CONDITIONS).map(([value, { label }]) => [value, label]),
      ),
      isRequired: true,
    },
  ];
};

export const MAX_UNITS = 100;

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
