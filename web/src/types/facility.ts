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
  /** Jumlah asli, termasuk yang sedang dipinjam. */
  stock: number;
  condition: FacilityCondition;
  /** Unit yang bisa dipinjam hari ini. */
  available: number;
};

export type LoanStatus =
  | "pending"
  | "approved"
  | "borrowed"
  | "returned"
  | "rejected"
  | "cancelled";
