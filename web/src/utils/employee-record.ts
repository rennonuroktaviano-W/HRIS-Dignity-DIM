import { longDate, rupiah } from "./format";

export type Value = string | number | null;
export type Row = Record<string, Value>;

type Base = {
  /** Sama dengan nama kolom di database. */
  name: string;
  label: string;
  hint?: string;
  isRequired?: boolean;
  /** Tidak dihitung di kelengkapan, karena tidak semua karyawan punya. */
  isOptional?: boolean;
  /** Ditutup sampai HR menekan tombol lihat. */
  isSecret?: boolean;
};

export type Field = Base &
  (
    | { kind: "text"; max: number; suggestions?: readonly string[] }
    /** Angka yang disimpan sebagai teks. `length` paling sedikit dan paling banyak. */
    | { kind: "digits"; length: readonly [number, number] }
    | { kind: "phone" | "email" | "money" | "check" }
    | { kind: "date"; isPast?: boolean }
    | { kind: "number"; min: number; max: number; hasDecimals?: boolean }
    | { kind: "choice"; options: Readonly<Record<string, string>> }
  );

const exactly = (length: number) => [length, length] as const;

export const BANKS = [
  "BCA",
  "BNI",
  "BRI",
  "BSI",
  "BTN",
  "CIMB Niaga",
  "Mandiri",
  "Permata",
];

export const EMPLOYMENT = {
  permanent: "Karyawan tetap",
  contract: "Kontrak (PKWT)",
  probation: "Probation",
  freelance: "Freelance",
} as const;

const address = (isKtp: boolean): Field[] => [
  { name: "street", label: isKtp ? "Alamat sesuai KTP" : "Alamat domisili", kind: "text", max: 200 },
  { name: "rt_rw", label: "RT/RW", kind: "text", max: 20 },
  { name: "village", label: "Kelurahan", kind: "text", max: 60 },
  { name: "district", label: "Kecamatan", kind: "text", max: 60 },
  { name: "city", label: "Kota atau kabupaten", kind: "text", max: 60 },
  { name: "province", label: "Provinsi", kind: "text", max: 60 },
  { name: "postal_code", label: "Kode pos", kind: "digits", length: exactly(5) },
];

/** Kelompok berisi satu data per karyawan. */
export type GroupKey = "profile" | "ktp" | "domicile" | "exit";
/** Kelompok yang barisnya bisa ditambah. */
export type ListKey = "families" | "educations" | "increments" | "assets";

export type Group = { key: GroupKey; title: string; fields: Field[] };
export type List = {
  key: ListKey;
  title: string;
  /** Sebutan satu barisnya, misalnya "keluarga". */
  item: string;
  empty: string;
  max: number;
  /** Boleh kosong tanpa dianggap belum lengkap. */
  isOptional?: boolean;
  fields: Field[];
};
export type Section = {
  title: string;
  tab: TabKey;
  groups: Group[];
  lists: List[];
};

export const TABS = {
  ringkasan: "Ringkasan",
  kepegawaian: "Kepegawaian",
  pribadi: "Pribadi",
  alamat: "Alamat dan kontak",
  keluarga: "Keluarga",
  pendidikan: "Pendidikan",
  kontrak: "Kontrak dan gaji",
  bank: "Bank dan BPJS",
  aset: "Aset dan surat",
  dokumen: "Dokumen",
} as const;
export type TabKey = keyof typeof TABS;

/** Bagian yang diubah sekaligus dalam satu formulir. */
export const SECTIONS = {
  kepegawaian: {
    title: "Kepegawaian",
    tab: "kepegawaian",
    groups: [
      {
        key: "profile",
        title: "Kepegawaian",
        fields: [
          { name: "employment_status", label: "Status karyawan", kind: "choice", options: EMPLOYMENT },
          { name: "entity", label: "Perusahaan", hint: "Kolom CPY di Excel, misalnya DIM.", kind: "text", max: 50 },
          { name: "grade_name", label: "Nama level", kind: "text", max: 50, suggestions: ["Staff", "Supervisor", "Assistant Manager", "Manager", "Director"] },
          { name: "grade_code", label: "Kode level", kind: "text", max: 30, isOptional: true },
          { name: "rank_group", label: "Golongan", kind: "text", max: 30, isOptional: true },
          { name: "sub_team", label: "Sub tim", kind: "text", max: 100, isOptional: true },
          { name: "document_in", label: "No. dokumen masuk", kind: "text", max: 30 },
          { name: "document_out", label: "No. dokumen keluar", kind: "text", max: 30, isOptional: true },
        ],
      },
    ],
    lists: [],
  },
  pribadi: {
    title: "Data pribadi",
    tab: "pribadi",
    groups: [
      {
        key: "profile",
        title: "Data pribadi",
        fields: [
          { name: "birth_place", label: "Tempat lahir", kind: "text", max: 60 },
          { name: "born_on", label: "Tanggal lahir", kind: "date", isPast: true },
          { name: "gender", label: "Jenis kelamin", kind: "choice", options: { male: "Laki-laki", female: "Perempuan" } },
          {
            name: "religion",
            label: "Agama",
            kind: "choice",
            options: { islam: "Islam", protestant: "Kristen", catholic: "Katolik", hindu: "Hindu", buddhist: "Buddha", confucian: "Konghucu", other: "Lainnya" },
          },
          {
            name: "marital_status",
            label: "Status pernikahan",
            kind: "choice",
            options: { single: "Belum menikah", married: "Menikah", divorced: "Cerai hidup", widowed: "Cerai mati" },
          },
          { name: "children", label: "Jumlah anak", kind: "number", min: 0, max: 20 },
          { name: "tax_status", label: "Status PTKP", kind: "text", max: 5, suggestions: ["TK-0", "TK-1", "TK-2", "TK-3", "K-0", "K-1", "K-2", "K-3"] },
          { name: "blood_type", label: "Golongan darah", kind: "choice", options: { A: "A", B: "B", AB: "AB", O: "O" } },
        ],
      },
      {
        key: "profile",
        title: "Nomor identitas",
        fields: [
          { name: "national_id", label: "NIK KTP", kind: "digits", length: exactly(16), isSecret: true },
          { name: "family_card", label: "No. kartu keluarga", kind: "digits", length: exactly(16), isSecret: true },
          { name: "tax_id", label: "NPWP", kind: "digits", length: [15, 16], isSecret: true },
          { name: "license_a", label: "No. SIM A", kind: "digits", length: [12, 16], isOptional: true, isSecret: true },
          { name: "license_c", label: "No. SIM C", kind: "digits", length: [12, 16], isOptional: true, isSecret: true },
        ],
      },
    ],
    lists: [],
  },
  alamat: {
    title: "Alamat dan kontak",
    tab: "alamat",
    groups: [
      {
        key: "profile",
        title: "Kontak",
        fields: [
          { name: "phone", label: "No. HP", kind: "phone" },
          { name: "other_phone", label: "No. HP kedua", kind: "phone", isOptional: true },
          { name: "work_phone", label: "No. HP kantor", kind: "phone", isOptional: true },
          { name: "personal_email", label: "Email pribadi", kind: "email" },
          { name: "work_email", label: "Email kantor", kind: "email", isOptional: true },
        ],
      },
      { key: "ktp", title: "Alamat KTP", fields: address(true) },
      { key: "domicile", title: "Alamat domisili", fields: address(false) },
    ],
    lists: [],
  },
  keluarga: {
    title: "Keluarga",
    tab: "keluarga",
    groups: [],
    lists: [
      {
        key: "families",
        title: "Keluarga yang bisa dihubungi",
        item: "keluarga",
        empty: "Belum ada keluarga yang dicatat.",
        max: 10,
        fields: [
          { name: "name", label: "Nama", kind: "text", max: 150, isRequired: true },
          { name: "relation", label: "Hubungan", kind: "text", max: 50, isRequired: true, suggestions: ["Suami", "Istri", "Orang tua", "Anak", "Kakak", "Adik", "Saudara"] },
          { name: "phone", label: "No. HP", kind: "phone" },
        ],
      },
    ],
  },
  pendidikan: {
    title: "Pendidikan",
    tab: "pendidikan",
    groups: [
      {
        key: "profile",
        title: "Pendidikan terakhir",
        fields: [
          {
            name: "education_level",
            label: "Pendidikan terakhir",
            kind: "choice",
            options: { sd: "SD", smp: "SMP", sma: "SMA/SMK", d3: "D3", s1: "S1", s2: "S2", s3: "S3" },
          },
        ],
      },
    ],
    lists: [
      {
        key: "educations",
        title: "Riwayat pendidikan",
        item: "pendidikan",
        empty: "Belum ada riwayat pendidikan.",
        max: 10,
        fields: [
          { name: "level", label: "Jenjang", kind: "choice", isRequired: true, options: { sma: "SMA/SMK", d3: "D3", s1: "S1", s2: "S2", s3: "S3" } },
          { name: "school", label: "Nama sekolah atau kampus", kind: "text", max: 150, isRequired: true },
          { name: "major", label: "Jurusan", kind: "text", max: 100 },
          { name: "score", label: "IPK atau nilai rata-rata", kind: "number", min: 0, max: 100, hasDecimals: true },
          { name: "graduated_year", label: "Tahun lulus", kind: "number", min: 1950, max: 2100 },
        ],
      },
    ],
  },
  kenaikan: {
    title: "Kenaikan gaji",
    tab: "kontrak",
    groups: [],
    lists: [
      {
        key: "increments",
        title: "Kenaikan gaji per tahun",
        item: "tahun",
        empty: "Belum ada kenaikan gaji yang dicatat.",
        max: 40,
        isOptional: true,
        fields: [
          { name: "year", label: "Tahun", kind: "number", min: 2000, max: 2100, isRequired: true },
          { name: "amount", label: "Kenaikan (Rp)", kind: "money", isRequired: true },
        ],
      },
    ],
  },
  bank: {
    title: "Bank dan BPJS",
    tab: "bank",
    groups: [
      {
        key: "profile",
        title: "Rekening",
        fields: [
          { name: "bank_name", label: "Nama bank", kind: "text", max: 50, suggestions: BANKS },
          { name: "bank_account", label: "No. rekening", kind: "digits", length: [5, 30], isSecret: true },
          { name: "bank_branch", label: "Cabang", kind: "text", max: 100 },
          { name: "bank_holder", label: "Atas nama", kind: "text", max: 150 },
        ],
      },
      {
        key: "profile",
        title: "BPJS",
        fields: [
          { name: "bpjs_employment", label: "No. BPJS Ketenagakerjaan", kind: "digits", length: exactly(11) },
          { name: "bpjs_health", label: "No. BPJS Kesehatan", kind: "digits", length: exactly(13) },
          { name: "clinic_name", label: "Faskes tingkat 1", kind: "text", max: 100 },
          { name: "clinic_code", label: "Kode faskes", kind: "text", max: 20, isOptional: true },
        ],
      },
    ],
    lists: [],
  },
  aset: {
    title: "Aset dan pakta integritas",
    tab: "aset",
    groups: [
      {
        key: "profile",
        title: "Pakta integritas",
        fields: [{ name: "integrity_pact_on", label: "Tanggal pakta integritas", kind: "date" }],
      },
    ],
    lists: [
      {
        key: "assets",
        title: "Aset kantor yang dipegang",
        item: "aset",
        empty: "Tidak ada aset kantor yang dipegang.",
        max: 20,
        isOptional: true,
        fields: [
          { name: "kind", label: "Jenis", kind: "choice", isRequired: true, options: { laptop: "Laptop", phone: "Handphone", other: "Lainnya" } },
          { name: "name", label: "Nama barang", kind: "text", max: 100 },
          { name: "asset_number", label: "Nomor aset", kind: "text", max: 60 },
          { name: "letter_number", label: "No. surat penggunaan", kind: "text", max: 60 },
        ],
      },
    ],
  },
  keluar: {
    title: "Karyawan keluar",
    tab: "aset",
    groups: [
      {
        key: "exit",
        title: "Karyawan keluar",
        fields: [
          {
            name: "reason",
            label: "Alasan keluar",
            kind: "choice",
            isOptional: true,
            options: { resign: "Resign", contract_ended: "Kontrak selesai", dismissed: "Diberhentikan", other: "Lainnya" },
          },
          { name: "letter_on", label: "Tanggal surat resign", kind: "date", isOptional: true },
          { name: "last_day", label: "Hari kerja terakhir", kind: "date", isOptional: true },
          { name: "effective_on", label: "Tanggal efektif keluar", kind: "date", isOptional: true },
          { name: "company_letter_on", label: "Tanggal surat balasan perusahaan", kind: "date", isOptional: true },
          { name: "has_confidentiality", label: "Surat kerahasiaan data", kind: "check", isOptional: true },
          { name: "has_handover", label: "Serah terima pekerjaan", kind: "check", isOptional: true },
          { name: "has_clearance", label: "Exit clearance", kind: "check", isOptional: true },
          { name: "has_interview", label: "Exit interview", kind: "check", isOptional: true },
        ],
      },
    ],
    lists: [],
  },
} as const satisfies Record<string, Section>;
export type SectionKey = keyof typeof SECTIONS;

export const isSection = (key: string): key is SectionKey =>
  Object.hasOwn(SECTIONS, key);
/** Bentuk umum satu bagian, tanpa tipe harfiahnya. */
export const sectionOf = (key: SectionKey): Section => SECTIONS[key];

export const sectionsOfTab = (tab: TabKey) =>
  (Object.keys(SECTIONS) as SectionKey[]).filter(
    (key) => SECTIONS[key].tab === tab,
  );

export type ContractType = keyof typeof EMPLOYMENT;

/** Isi satu kontrak atau addendumnya. Jenisnya diatur terpisah. */
export const CONTRACT_FIELDS: Field[] = [
  { name: "letter_number", label: "No. surat atau SK", kind: "text", max: 60 },
  { name: "start_on", label: "Mulai", kind: "date" },
  { name: "end_on", label: "Selesai", hint: "Kosongkan untuk karyawan tetap.", kind: "date" },
  { name: "salary", label: "Gaji per bulan (Rp)", kind: "money" },
  { name: "daily_allowance", label: "Makan dan transport per hari (Rp)", kind: "money" },
  { name: "outpatient_limit", label: "Rawat jalan (Rp)", kind: "money" },
  { name: "health_cover", label: "BPJS Kesehatan", kind: "text", max: 50, suggestions: ["Kelas 1", "Kelas 2", "Kelas 3"] },
  { name: "employment_cover", label: "BPJS Ketenagakerjaan", kind: "text", max: 50, suggestions: ["JHT, JKK & JKM", "JKK & JKM"] },
  { name: "accident_cover", label: "Asuransi kecelakaan diri", kind: "text", max: 100 },
];

export type Contract = {
  id: number;
  /** Kontrak yang diubah oleh addendum ini. */
  addendumOf: number | null;
  type: ContractType;
  sequence: number | null;
  values: Row;
};

/** Semua data karyawan di luar tabel `employees`. */
export type EmployeeRecord = {
  groups: Record<GroupKey, Row>;
  lists: Record<ListKey, Row[]>;
  contracts: Contract[];
};

export const isFilled = (value: Value | undefined): value is string | number =>
  value !== null && value !== undefined && value !== "";

export function displayValue(field: Field, value: Value | undefined): string | null {
  if (field.kind === "check") return value ? "Sudah" : "Belum";
  if (!isFilled(value)) return null;
  switch (field.kind) {
    case "date":
      return longDate(String(value));
    case "money":
      return rupiah(Number(value));
    case "choice":
      return field.options[value] ?? String(value);
    case "number":
      return field.hasDecimals
        ? Number(value).toLocaleString("id-ID", { maximumFractionDigits: 2 })
        : String(value);
    default:
      return String(value);
  }
}

export type Progress = { filled: number; total: number };

/** Berapa isian wajib yang sudah terisi di satu bagian. */
export function sectionProgress(key: SectionKey, record: EmployeeRecord): Progress {
  const { groups, lists } = sectionOf(key);
  const values = [
    ...groups.flatMap((group) =>
      group.fields
        .filter((field) => !field.isOptional)
        .map((field) => isFilled(record.groups[group.key][field.name])),
    ),
    ...lists
      .filter((list) => !list.isOptional)
      .map((list) => record.lists[list.key].length > 0),
  ];
  return { filled: values.filter(Boolean).length, total: values.length };
}

export function tabProgress(tab: TabKey, record: EmployeeRecord): Progress {
  const parts = sectionsOfTab(tab).map((key) => sectionProgress(key, record));
  if (tab === "kontrak") {
    parts.push({ filled: record.contracts.length > 0 ? 1 : 0, total: 1 });
  }
  return sumProgress(parts);
}

const sumProgress = (parts: Progress[]): Progress => ({
  filled: parts.reduce((sum, part) => sum + part.filled, 0),
  total: parts.reduce((sum, part) => sum + part.total, 0),
});

export const recordProgress = (record: EmployeeRecord) =>
  sumProgress(
    (Object.keys(TABS) as TabKey[]).map((tab) => tabProgress(tab, record)),
  );

export const isSameAddress = ({ ktp, domicile }: EmployeeRecord["groups"]) =>
  address(true).some(({ name }) => isFilled(ktp[name])) &&
  address(true).every(({ name }) => (ktp[name] ?? null) === (domicile[name] ?? null));

/** Lama antara dua tanggal, misalnya 2 tahun 3 bulan. */
export function duration(from: string, to: string): string {
  if (to < from) return "Belum mulai";
  const [y1, m1, d1] = from.split("-").map(Number);
  const [y2, m2, d2] = to.split("-").map(Number);
  const months = (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0);
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return (
    [years && `${years} tahun`, rest && `${rest} bulan`]
      .filter(Boolean)
      .join(" ") || "Kurang dari sebulan"
  );
}

export const ageOf = (bornOn: string, today: string) =>
  Number(today.slice(0, 4)) -
  Number(bornOn.slice(0, 4)) -
  (today.slice(5) < bornOn.slice(5) ? 1 : 0);

const DAY = 86_400_000;

/** Keadaan kontrak hari ini beserta sisa harinya. */
export function contractState(values: Row, today: string) {
  const start = values.start_on as string | null;
  const end = values.end_on as string | null;
  if (start && start > today) return { label: "Belum mulai", tone: "info" } as const;
  if (!end) return { label: "Berjalan", tone: "success" } as const;
  const left = Math.round((Date.parse(end) - Date.parse(today)) / DAY);
  if (left < 0) return { label: "Selesai", tone: "neutral" } as const;
  return {
    label: left === 0 ? "Berakhir hari ini" : `Sisa ${left} hari`,
    tone: left <= 30 ? "warning" : "success",
  } as const;
}

export const contractName = ({ type, sequence }: Pick<Contract, "type" | "sequence">) =>
  type === "contract" ? `Kontrak${sequence ? ` ${sequence}` : ""}` : EMPLOYMENT[type];
