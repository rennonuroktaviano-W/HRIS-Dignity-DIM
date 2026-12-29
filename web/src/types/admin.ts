import type { ThemeName } from "@/utils/themes";

export type ActionResult<T extends object = object> =
  | ({ ok: true } & T)
  | { ok: false; error: string };

/** Data login yang hanya ditampilkan sekali. */
export type NewLogin = {
  employeeId: number;
  companyCode: string;
  name: string;
  password: string;
};

export type Office = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  radius: number;
  employees: number;
};

export type Option = { id: number; name: string };

export type EmployeeDetail = {
  id: number;
  name: string;
  picture: string | null;
  /** Kosong kalau karyawan belum punya akun. */
  loginName: string | null;
  number: string;
  position: string;
  division: string;
  department: string | null;
  joinedOn: string | null;
  officeId: number | null;
  office: string | null;
  /** Atasan pilihan HR. Hanya berlaku kalau `head` kosong. */
  managerId: number | null;
  manager: string | null;
  /** Head divisinya di Struktur, yang otomatis menjadi atasan. */
  head: string | null;
  canWorkOutside: boolean;
  isHr: boolean;
  isActive: boolean;
  companyCode: string;
};

export type ReviewStatus = "pending" | "approved" | "rejected";

export type Decision = Exclude<ReviewStatus, "pending">;

export type LeaveType = "annual" | "permit" | "sick";

export type RegulationChapter = {
  title: string;
  /** Nomor pasal berlanjut dari bab sebelumnya. */
  articles: { number: number; title: string; body: string }[];
};

export type Regulation = {
  id: number;
  title: string;
  number: string | null;
  effectiveOn: string | null;
  /** Ukuran PDF, kosong kalau tidak ada filenya. */
  size: number | null;
  addedAt: string;
  chapters: RegulationChapter[];
};

/** Bukti absen masuk atau pulang. Waktu mengikuti zona perusahaan. */
export type AttendanceProof = {
  id: number;
  type: "in" | "out";
  takenAt: string;
  receivedAt: string;
  latitude: number;
  longitude: number;
  accuracy: number;
  office: {
    name: string;
    latitude: number;
    longitude: number;
    radius: number;
  } | null;
  distance: number | null;
  outside: {
    type: "field" | "home";
    place: string | null;
    note: string;
    review: ReviewStatus;
    reviewer: string | null;
    reviewedAt: string | null;
    reviewNote: string | null;
  } | null;
};

export type AnnouncementStatus = "published" | "scheduled" | "draft";

export type Announcement = {
  id: number;
  title: string;
  summary: string;
  body: string;
  sender: string;
  status: AnnouncementStatus;
  /** Waktu terbit setempat, kosong kalau masih draf. */
  publishedAt: string | null;
  allowLikes: boolean;
  allowComments: boolean;
};

export type AnnouncementComment = {
  id: number;
  name: string;
  picture: string | null;
  position: string | null;
  isHr: boolean;
  isMine: boolean;
  body: string;
  sentAt: string;
};

/** Perusahaan klien yang bisa diubah pemilik Dignity. */
export type Client = {
  id: number;
  name: string;
  code: string;
  workStart: string;
  workEnd: string;
  theme: ThemeName;
};

/** Profil perusahaan yang diisi HR. */
export type CompanyProfile = {
  name: string;
  code: string;
  industry: string | null;
  taxId: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  theme: ThemeName;
};
