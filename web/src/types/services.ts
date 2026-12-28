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

/** Foto atau PDF yang dilampirkan. */
export type Attachment = {
  id: number;
  /** Nama asli PDF, kosong untuk foto. */
  name: string | null;
  size: number;
  isPdf: boolean;
};

export type TicketMessage = {
  id: number;
  name: string;
  isHr: boolean;
  isMine: boolean;
  /** Kosong kalau pesannya hanya lampiran. */
  body: string;
  sentAt: string;
  files: Attachment[];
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

export const PLAN_CATEGORIES = {
  visit: "Kunjungan",
  meeting: "Rapat",
  task: "Tugas",
  other: "Lainnya",
} as const;

export type PlanCategory = keyof typeof PLAN_CATEGORIES;
export type PlanStatus = "planned" | "done";

export type PerformanceTarget = {
  id: number;
  name: string;
  unit: string;
  target: number;
  actual: number;
};

/** Hasil kerja yang dikirim karyawan untuk diperiksa HR. */
export type PerformanceReport = {
  id: number;
  period: string;
  title: string;
  unit: string | null;
  amount: number | null;
  note: string;
  status: "pending" | "approved" | "rejected";
  reviewNote: string | null;
  submittedAt: string;
  files: Attachment[];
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
