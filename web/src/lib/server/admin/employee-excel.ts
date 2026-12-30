import "server-only";
import {
  EMPLOYMENT,
  type ContractType,
  type ListKey,
  type Row,
} from "@/utils/employee-record";
import { invalid } from "../api";
import { readWorkbook, type Cells } from "../excel";

const SHEET = "ED-Active";

type Choices = Record<string, string>;

export type ExcelContract = Row & {
  type: ContractType;
  sequence: number | null;
};

/** Satu karyawan dari Excel, sudah dalam bentuk isi tabel. */
export type ExcelPerson = {
  row: number;
  number: string | null;
  name: string;
  position: string | null;
  joinedOn: string | null;
  profile: Row;
  addresses: { ktp: Row; domicile: Row };
  lists: Record<ListKey, Row[]>;
  contracts: { values: ExcelContract; addendum: Row | null }[];
  /** Nama isian yang dilewati atau perlu dicek HR, tanpa nilainya. */
  problems: string[];
};

/** Judul yang harus ada, supaya kolom yang bergeser langsung ketahuan. */
const HEADERS: Record<number, string> = {
  4: "NIK Karyawan",
  6: "Nama Karyawan",
  14: "Tanggal Join",
  22: "Tanggal Lahir",
  34: "NIK KTP",
  37: "No. Rek BCA",
  46: "Alamat KTP",
  61: "No. HP 1",
  71: "Status Pendidikan",
  92: "Pakta Integritas",
  105: "Status Kontrak",
  113: "Mulai Pengangkatan",
  120: "Mulai Probation",
  127: "Kontrak 1 - Mulai",
  139: "Addendum Kontrak 1",
  147: "Kontrak 2 - Mulai",
  159: "Kontrak 3 - Mulai",
  171: "Kontrak 4 - Mulai",
  183: "Kontrak 5 - Mulai",
};

const STATUS: Choices = {
  permanent: "permanent",
  "contract - pkwt": "contract",
  "contract - probation": "probation",
  freelance: "freelance",
};
const GENDER: Choices = { "laki-laki": "male", perempuan: "female" };
const RELIGION: Choices = {
  islam: "islam",
  kristen: "protestant",
  katolik: "catholic",
  katholik: "catholic",
  hindu: "hindu",
  buddha: "buddhist",
  budha: "buddhist",
  konghucu: "confucian",
};
const MARITAL: Choices = {
  single: "single",
  "belum menikah": "single",
  menikah: "married",
  "cerai hidup": "divorced",
  "cerai mati": "widowed",
};
const EDUCATION: Choices = {
  sd: "sd",
  smp: "smp",
  "smk/u": "sma",
  "sma/smk": "sma",
  d3: "d3",
  s1: "s1",
  s2: "s2",
  s3: "s3",
};
const BLOOD: Choices = { a: "A", b: "B", ab: "AB", o: "O" };

const MONTHS = [
  "januari", "februari", "maret", "april", "mei", "juni",
  "juli", "agustus", "september", "oktober", "november", "desember",
];

const toIso = (year: number, month: number, day: number) => {
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && year >= 1900 && year <= 2100
    ? date.toISOString().slice(0, 10)
    : null;
};

/** Tanggal bisa berupa angka Excel, 31-12-2025, atau 31 Desember 2025. */
function parseDate(value: string | number) {
  if (typeof value === "number") {
    // Hari ke-0 Excel, sudah memperhitungkan 29 Februari 1900 yang salah.
    const date = new Date(Date.UTC(1899, 11, 30) + Math.floor(value) * 86_400_000);
    return toIso(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
  }
  const [, day, month, year] =
    /^(\d{1,2})[\s/-]+(\d{1,2}|[a-z]+)[\s/-]+(\d{4})$/i.exec(value) ?? [];
  if (!day) return null;
  const number =
    Number(month) || MONTHS.indexOf(month.toLowerCase()) + 1;
  return number ? toIso(Number(year), number, Number(day)) : null;
}

/** Pembaca satu baris Excel. Isian yang salah dilewati dan dicatat. */
function reader(row: Cells, warn: (label: string) => void) {
  const raw = (column: number) => {
    const value = row.get(column);
    if (value === undefined || /^(?:[-–\s.]|RT|RW)*$/i.test(String(value))) {
      return null;
    }
    return value;
  };
  const checked =
    <T, A extends unknown[]>(
      convert: (value: string | number, ...rest: A) => T | null,
    ) =>
    (column: number, label: string, ...rest: A): T | null => {
      const value = raw(column);
      if (value === null) return null;
      const result = convert(value, ...rest);
      if (result === null) warn(label);
      return result;
    };
  return {
    text: checked((value, max: number) => {
      const text = String(value).replace(/\s+/g, " ").trim();
      return text.length <= max ? text : null;
    }),
    digits: checked((value, min: number, max: number = min) => {
      const digits = String(value).replace(/[\s.-]/g, "");
      return /^\d+$/.test(digits) && digits.length >= min && digits.length <= max
        ? digits
        : null;
    }),
    phone: checked((value) => {
      const phone = String(value).replace(/[\s().-]/g, "");
      return /^\+?\d{8,15}$/.test(phone) ? phone : null;
    }),
    email: checked((value) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value)) ? String(value) : null,
    ),
    date: checked(parseDate),
    number: checked((value, min: number, max: number) => {
      const number = Number(String(value).replace(",", "."));
      return number >= min && number <= max ? number : null;
    }),
    money: checked((value) => {
      const amount = Number(value);
      return Number.isInteger(amount) && amount >= 0 && amount <= 1_000_000_000
        ? amount
        : null;
    }),
    choice: checked((value, options: Choices) => {
      const key = String(value).toLowerCase().replace(/\s+/g, " ");
      return Object.hasOwn(options, key) ? options[key] : null;
    }),
  };
}

type Reader = ReturnType<typeof reader>;

/** Mengubah satu baris Excel menjadi isi tabel. */
function convert(index: number, row: Cells): ExcelPerson {
  const problems: string[] = [];
  const read = reader(row, (label) => problems.push(label));
  const { text, digits, phone, email, date, number, money, choice } = read;

  const account = digits(37, "No. rekening", 5, 30);
  const bornOn = date(22, "Tanggal lahir");
  // Tanggal lahir juga ditulis terpisah di Excel, jadi bisa dibandingkan.
  if (bornOn && Number(row.get(25)) !== Number(bornOn.slice(0, 4))) {
    problems.push("Tanggal lahir berbeda dengan kolom tahun lahirnya");
  }
  const profile = {
    entity: text(5, "CPY", 50),
    document_in: text(2, "No. dokumen masuk", 30),
    document_out: text(3, "No. dokumen keluar", 30),
    sub_team: text(10, "Sub team", 100),
    grade_code: text(11, "Kode level", 30),
    grade_name: titleCase(text(12, "Nama level", 50)),
    rank_group: text(13, "Golongan", 30),
    employment_status: choice(20, "Status karyawan", STATUS),
    integrity_pact_on: date(92, "Pakta integritas"),
    birth_place: text(21, "Tempat lahir", 60),
    born_on: bornOn,
    gender: choice(28, "Jenis kelamin", GENDER),
    religion: choice(29, "Agama", RELIGION),
    marital_status: choice(30, "Status pernikahan", MARITAL),
    children: number(31, "Jumlah anak", 0, 20),
    tax_status: text(32, "Status PTKP", 5),
    blood_type: choice(33, "Golongan darah", BLOOD),
    national_id: digits(34, "NIK KTP", 16),
    family_card: digits(35, "No. KK", 16),
    tax_id: digits(36, "NPWP", 15, 16),
    license_a: digits(44, "No. SIM A", 12, 16),
    license_c: digits(45, "No. SIM C", 12, 16),
    work_phone: phone(60, "No. HP kantor"),
    phone: phone(61, "No. HP 1"),
    other_phone: phone(62, "No. HP 2"),
    personal_email: email(63, "Email pribadi"),
    work_email: email(64, "Email kantor"),
    education_level: choice(71, "Pendidikan terakhir", EDUCATION),
    bank_name: account && "BCA",
    bank_branch: text(38, "Cabang bank", 100),
    bank_account: account,
    bank_holder: text(39, "Atas nama", 150),
    bpjs_employment: digits(40, "No. BPJS Ketenagakerjaan", 11),
    bpjs_health: digits(41, "No. BPJS Kesehatan", 13),
    clinic_name: text(42, "Faskes", 100),
    clinic_code: text(43, "Kode faskes", 20),
  };

  const address = (first: number, kind: string) => ({
    street: text(first, `Alamat ${kind}`, 200),
    rt_rw: text(first + 1, `RT/RW ${kind}`, 20),
    village: withoutPrefix(text(first + 2, `Kelurahan ${kind}`, 60)),
    district: withoutPrefix(text(first + 3, `Kecamatan ${kind}`, 60)),
    city: text(first + 4, `Kota ${kind}`, 60),
    province: text(first + 5, `Provinsi ${kind}`, 60),
    postal_code: digits(first + 6, `Kode pos ${kind}`, 5),
  });

  const families = [65, 68]
    .map((first, index) => ({
      name: text(first, `Nama keluarga ${index + 1}`, 150),
      relation: text(first + 1, `Hubungan keluarga ${index + 1}`, 50),
      phone: phone(first + 2, `No. HP keluarga ${index + 1}`),
    }))
    .filter(({ name, relation }) => name && relation);

  const educations = Object.entries({ s3: 72, s2: 76, s1: 80, d3: 84, sma: 88 })
    .map(([level, first]) => ({
      level,
      school: text(first, `Nama sekolah ${level}`, 150),
      major: text(first + 1, `Jurusan ${level}`, 100),
      score: number(first + 2, `IPK ${level}`, 0, 100),
      graduated_year: number(first + 3, `Tahun lulus ${level}`, 1950, 2100),
    }))
    .filter(({ school }) => school);

  const increments = [2027, 2026, 2025, 2024, 2023, 2022]
    .map((year, index) => ({
      year,
      amount: money(99 + index, `Kenaikan gaji ${year}`),
    }))
    .filter(({ amount }) => amount !== null);

  const assets = [
    { kind: "laptop", used: 95, id: 96 },
    { kind: "phone", used: 97, id: 98 },
  ]
    .filter(({ used }) => /^ya$/i.test(String(row.get(used) ?? "")))
    .map(({ kind, id }) => ({
      kind,
      asset_number: text(id, "Nomor aset", 60),
      letter_number: text(94, "Surat penggunaan aset", 60),
    }));

  return {
    row: index,
    number: text(4, "NIK karyawan", 30),
    name: String(row.get(6)),
    position: text(7, "Nama posisi", 100),
    joinedOn: date(14, "Tanggal join"),
    profile,
    addresses: { ktp: address(46, "KTP"), domicile: address(53, "domisili") },
    lists: { families, educations, increments, assets },
    contracts: contractsOf(row, read, problems),
    problems,
  };
}

function contractsOf(
  row: Cells,
  { text, date, money }: Reader,
  problems: string[],
): ExcelPerson["contracts"] {
  /** Kelas BPJS kadang terisi angka uang karena kolomnya bergeser. */
  const cover = (column: number, name: string) => {
    const value = text(column, name, 50);
    if (value === null || /[a-z]/i.test(value)) return value;
    problems.push(name);
    return null;
  };
  /** Hak di Excel selalu berurutan: gaji, makan, BPJS, BPJS TK, rawat jalan. */
  const benefits = (first: number, name: string): Row => ({
    salary: money(first, `Gaji ${name}`),
    // Nol berarti tidak ada tunjangan, sama dengan kosong.
    daily_allowance: money(first + 1, `Tunjangan harian ${name}`) || null,
    health_cover: cover(first + 2, `BPJS Kesehatan ${name}`),
    employment_cover: text(first + 3, `BPJS TK ${name}`, 50),
    outpatient_limit: money(first + 4, `Rawat jalan ${name}`),
  });

  const contracts: ExcelContract[] = [
    {
      type: "probation" as const,
      sequence: null,
      start_on: date(120, "Mulai probation"),
      ...benefits(121, "probation"),
      end_on: date(126, "Selesai probation"),
    },
    ...[127, 147, 159, 171, 183].map((first, index) => {
      const name = `kontrak ${index + 1}`;
      return {
        type: "contract" as const,
        sequence: index + 1,
        start_on: date(first, `Mulai ${name}`),
        ...benefits(first + 3, name),
        accident_cover: text(first + 8, `Asuransi ${name}`, 100),
        end_on: date(first + 9, `Selesai ${name}`),
      };
    }),
    {
      type: "permanent" as const,
      sequence: null,
      start_on: date(113, "Mulai karyawan tetap"),
      letter_number: text(114, "Nomor SK", 60),
      ...benefits(115, "karyawan tetap"),
    },
  ].filter((item) =>
    Object.entries(item).some(
      ([name, value]) =>
        name !== "type" && name !== "sequence" && value !== null,
    ),
  );

  // Kontrak yang berjalan ditulis lagi secara ringkas di kolom 105 sampai 109.
  const current = String(row.get(105) ?? "");
  const sequence = Number(/^kontrak (\d)$/i.exec(current)?.[1]) || null;
  const type = sequence
    ? "contract"
    : (["permanent", "freelance"] as const).find(
        (name) => name === current.toLowerCase(),
      );
  if (type) {
    const start = date(106, "Mulai kontrak saat ini");
    const end = date(109, "Selesai kontrak saat ini");
    const same = contracts.find(
      (item) => item.type === type && item.sequence === sequence,
    );
    if (!same) {
      contracts.push({ type, sequence, start_on: start, end_on: end });
    } else if (
      (start && same.start_on && start !== same.start_on) ||
      (end && same.end_on && end !== same.end_on)
    ) {
      problems.push(`Tanggal ${current} ditulis berbeda di dua tempat`);
    } else {
      same.start_on ??= start;
      same.end_on ??= end;
    }
  }

  const addendum = {
    start_on: date(139, "Addendum kontrak 1"),
    ...benefits(142, "addendum kontrak 1"),
  };
  const hasAddendum = Object.values(addendum).some((value) => value !== null);
  if (hasAddendum && !contracts.some((item) => item.sequence === 1)) {
    problems.push("Addendum tanpa kontrak 1");
  }

  return contracts
    .filter(({ start_on, end_on, type, sequence }) => {
      const isReversed = start_on && end_on && end_on < start_on;
      if (isReversed) {
        problems.push(
          `${sequence ? `Kontrak ${sequence}` : EMPLOYMENT[type]} selesai sebelum mulai`,
        );
      }
      return !isReversed;
    })
    .map((values) => ({
      values,
      addendum: hasAddendum && values.sequence === 1 ? addendum : null,
    }));
}

const titleCase = (value: string | null) =>
  value &&
  value.toLowerCase().replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());

/** Judul kolomnya sudah menyebut kelurahan atau kecamatan. */
const withoutPrefix = (value: string | null) =>
  value && value.replace(/^(?:kel|kec)\.\s*/i, "");

/** Membaca lembar karyawan aktif dari Excel HR. */
export function readPeople(file: Buffer): ExcelPerson[] {
  const rows = readWorkbook(file).get(SHEET);
  if (!rows) throw invalid(`Lembar "${SHEET}" tidak ada di file itu.`);
  const titles = rows.get(2);
  for (const [column, title] of Object.entries(HEADERS)) {
    if (!String(titles?.get(Number(column)) ?? "").startsWith(title)) {
      throw invalid(
        `Susunan kolomnya berbeda. Kolom ke-${column} seharusnya "${title}".`,
      );
    }
  }
  return [...rows]
    .filter(([row, cells]) => row > 2 && /[a-z]/i.test(String(cells.get(6) ?? "")))
    .map(([row, cells]) => convert(row, cells));
}
