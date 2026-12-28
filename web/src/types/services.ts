export const TICKET_CATEGORIES = {
  payroll: "Gaji",
  attendance: "Absen dan cuti",
  benefit: "Tunjangan",
  document: "Surat dan dokumen",
  complaint: "Keluhan",
  other: "Lainnya",
} as const;

export type TicketCategory = keyof typeof TICKET_CATEGORIES;
export type TicketStatus = "open" | "answered" | "closed";

export type TicketMessage = {
  id: number;
  name: string;
  isHr: boolean;
  isMine: boolean;
  body: string;
  sentAt: string;
};

export const MEDICAL_TYPES = {
  outpatient: "Rawat jalan",
  inpatient: "Rawat inap",
  medicine: "Obat",
  dental: "Gigi",
  glasses: "Kacamata",
  maternity: "Melahirkan",
  other: "Lainnya",
} as const;

export type MedicalType = keyof typeof MEDICAL_TYPES;
export type VisitStatus = "planned" | "done" | "cancelled";

export type PerformanceTarget = {
  id: number;
  name: string;
  unit: string;
  target: number;
  actual: number;
};

/** Dokumen yang diminta dari setiap karyawan. */
export const REQUIRED_DOCUMENTS = {
  cv: "CV",
  ktp: "KTP",
  kk: "Kartu keluarga",
  npwp: "NPWP",
  diploma: "Ijazah",
  bpjs: "BPJS",
  bankbook: "Buku tabungan",
} as const;

export type RequiredDocument = keyof typeof REQUIRED_DOCUMENTS;
export type DocumentType = RequiredDocument | "other";
