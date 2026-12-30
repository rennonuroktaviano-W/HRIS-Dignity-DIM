export type FacilityCategory =
  | "electronic"
  | "vehicle"
  | "room"
  | "equipment"
  | "other";

export type FacilityCondition = "good" | "service" | "broken";

export type FacilityItem = {
  id: number;
  name: string;
  category: FacilityCategory;
  brand: string | null;
  model: string | null;
  /** Alamat fotonya di web admin. */
  photo: string | null;
  /** Jumlah asli, termasuk yang sedang dipinjam dan yang rusak. */
  stock: number;
  /** Unit yang tidak rusak, jadi boleh dipinjam. */
  usable: number;
  /** Unit yang perlu servis. */
  service: number;
  /** Data tiap unitnya sudah diisi HR. */
  hasUnits: boolean;
  /** Unit yang bisa dipinjam hari ini. */
  available: number;
};

export type FacilityUnit = {
  id: number;
  number: string;
  serial: string | null;
  color: string | null;
  condition: FacilityCondition;
};

export type LoanStatus =
  | "pending"
  | "approved"
  | "borrowed"
  | "returned"
  | "rejected"
  | "cancelled";
