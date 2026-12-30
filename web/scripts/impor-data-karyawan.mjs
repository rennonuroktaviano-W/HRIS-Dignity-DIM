// Mengisi data karyawan lengkap dari Excel HR (lembar "ED-Active").
// Jalankan: npm run db:data -- "lokasi/file.xlsx"
//
// Karyawan dicocokkan dari NIK, lalu dari nama. Nama yang ditulis berbeda
// dipasangkan sendiri: --pasangan "NIK di Excel=NIK di database,..."
// Hanya melihat hasilnya tanpa menyimpan: tambahkan --cek.
//
// Yang sudah diisi HR di web tidak ditimpa, jadi aman dijalankan lagi.
// Isi Excel tidak pernah dicetak, hanya nama karyawan dan nama kolomnya.
import { readFile } from "node:fs/promises";
import { BlockList, isIPv4 } from "node:net";
import { parseArgs } from "node:util";
import mysql from "mysql2/promise";
import { connectionOptions } from "../src/lib/server/db-options.mjs";
import { readWorkbook } from "./baca-excel.mjs";
import { acceptDefaults, ask, parseYesNo, run } from "./tanya.mjs";

const SHEET = "ED-Active";
/** Jabatan pengganti dari `db:impor` saat jabatan aslinya tidak ada. */
const NO_POSITION = "Karyawan";

/** Judul yang harus ada, supaya kolom yang bergeser langsung ketahuan. */
const HEADERS = {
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

const STATUS = {
  permanent: "permanent",
  "contract - pkwt": "contract",
  "contract - probation": "probation",
  freelance: "freelance",
};
const GENDER = { "laki-laki": "male", perempuan: "female" };
const RELIGION = {
  islam: "islam",
  kristen: "protestant",
  katolik: "catholic",
  katholik: "catholic",
  hindu: "hindu",
  buddha: "buddhist",
  budha: "buddhist",
  konghucu: "confucian",
};
const MARITAL = {
  single: "single",
  "belum menikah": "single",
  menikah: "married",
  "cerai hidup": "divorced",
  "cerai mati": "widowed",
};
const EDUCATION = {
  sd: "sd",
  smp: "smp",
  "smk/u": "sma",
  "sma/smk": "sma",
  d3: "d3",
  s1: "s1",
  s2: "s2",
  s3: "s3",
};
const BLOOD = { a: "A", b: "B", ab: "AB", o: "O" };

const MONTHS = [
  "januari", "februari", "maret", "april", "mei", "juni",
  "juli", "agustus", "september", "oktober", "november", "desember",
];

const toIso = (year, month, day) => {
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && year >= 1900 && year <= 2100
    ? date.toISOString().slice(0, 10)
    : null;
};

/** Tanggal bisa berupa angka Excel, 31-12-2025, atau 31 Desember 2025. */
function parseDate(value) {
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
function reader(row, warn) {
  const raw = (column) => {
    const value = row.get(column);
    if (value === undefined || /^(?:[-–\s.]|RT|RW)*$/i.test(String(value))) {
      return null;
    }
    return value;
  };
  const checked = (convert) => (column, label, ...rest) => {
    const value = raw(column);
    if (value === null) return null;
    const result = convert(value, ...rest);
    if (result === null) warn(label);
    return result;
  };
  return {
    text: checked((value, max) => {
      const text = String(value).replace(/\s+/g, " ").trim();
      return text.length <= max ? text : null;
    }),
    digits: checked((value, min, max = min) => {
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
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : null,
    ),
    date: checked(parseDate),
    number: checked((value, min, max) => {
      const number = Number(String(value).replace(",", "."));
      return number >= min && number <= max ? number : null;
    }),
    money: checked((value) => {
      const amount = Number(value);
      return Number.isInteger(amount) && amount >= 0 && amount <= 1_000_000_000
        ? amount
        : null;
    }),
    choice: checked((value, options) =>
      options[String(value).toLowerCase().replace(/\s+/g, " ")] ?? null,
    ),
  };
}

/** Mengubah satu baris Excel menjadi isi tabel. */
function convert(row) {
  const problems = [];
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

  const address = (first, kind) => ({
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
    .filter(({ used }) => /^ya$/i.test(row.get(used) ?? ""))
    .map(({ kind, id }) => ({
      kind,
      asset_number: text(id, "Nomor aset", 60),
      letter_number: text(94, "Surat penggunaan aset", 60),
    }));

  return {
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

function contractsOf(row, { text, date, money }, problems) {
  /** Hak di Excel selalu berurutan: gaji, makan, BPJS, BPJS TK, rawat jalan. */
  const benefits = (first, name) => ({
    salary: money(first, `Gaji ${name}`),
    // Nol berarti tidak ada tunjangan, sama dengan kosong.
    daily_allowance: money(first + 1, `Tunjangan harian ${name}`) || null,
    health_cover: cover(text(first + 2, `BPJS Kesehatan ${name}`, 50), name),
    employment_cover: text(first + 3, `BPJS TK ${name}`, 50),
    outpatient_limit: money(first + 4, `Rawat jalan ${name}`),
  });
  const cover = (value, name) => {
    if (value === null || /[a-z]/i.test(value)) return value;
    problems.push(`BPJS Kesehatan ${name}`);
    return null;
  };

  const contracts = [
    {
      type: "probation",
      sequence: null,
      start_on: date(120, "Mulai probation"),
      ...benefits(121, "probation"),
      end_on: date(126, "Selesai probation"),
    },
    ...[127, 147, 159, 171, 183].map((first, index) => {
      const name = `kontrak ${index + 1}`;
      return {
        type: "contract",
        sequence: index + 1,
        start_on: date(first, `Mulai ${name}`),
        ...benefits(first + 3, name),
        accident_cover: text(first + 8, `Asuransi ${name}`, 100),
        end_on: date(first + 9, `Selesai ${name}`),
      };
    }),
    {
      type: "permanent",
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
  const sequence = Number(/^kontrak (\d)$/i.exec(current)?.[1]);
  const type = sequence
    ? "contract"
    : { permanent: "permanent", freelance: "freelance" }[current.toLowerCase()];
  if (type) {
    const start = date(106, "Mulai kontrak saat ini");
    const end = date(109, "Selesai kontrak saat ini");
    const same = contracts.find(
      (item) => item.type === type && item.sequence === (sequence || null),
    );
    if (!same) {
      contracts.push({
        type,
        sequence: sequence || null,
        start_on: start,
        end_on: end,
      });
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
  const first = contracts.find((item) => item.sequence === 1);
  if (Object.values(addendum).some((value) => value !== null)) {
    if (first) first.addendum = { type: "contract", ...addendum };
    else problems.push("Addendum tanpa kontrak 1");
  }

  return contracts.filter((item) => {
    const isReversed = item.end_on && item.start_on && item.end_on < item.start_on;
    if (isReversed) {
      problems.push(
        `${item.sequence ? `Kontrak ${item.sequence}` : item.type} selesai sebelum mulai`,
      );
    }
    return !isReversed;
  });
}

const titleCase = (value) =>
  value &&
  value.toLowerCase().replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());

/** Judul kolomnya sudah menyebut kelurahan atau kecamatan. */
const withoutPrefix = (value) =>
  value && value.replace(/^(?:kel|kec)\.\s*/i, "");

const plainName = (name) => name.toLowerCase().replace(/\s+/g, " ").trim();

function parsePairs(value = "") {
  return new Map(
    value
      .split(",")
      .filter((pair) => pair.trim())
      .map((pair) => {
        const ids = pair.split("=").map((id) => id.trim());
        if (ids.length !== 2 || !ids.every(Boolean)) {
          throw new Error("Tulis --pasangan seperti ini: 20210111001=KRY-010");
        }
        return ids;
      }),
  );
}

/** Mencocokkan dari NIK, pasangan yang ditulis, lalu nama yang sama persis. */
function match(people, employees, pairs) {
  const taken = new Set();
  const find = (test) => {
    const found = employees.filter((e) => !taken.has(e.id) && test(e));
    if (found.length !== 1) return null;
    taken.add(found[0].id);
    return found[0];
  };
  for (const [from, to] of pairs) {
    if (!people.some((p) => p.number === from)) {
      throw new Error(`NIK ${from} tidak ada di Excel.`);
    }
    if (!employees.some((e) => [from, to].includes(e.employee_number))) {
      throw new Error(`NIK ${to} tidak ada di database.`);
    }
  }
  const result = new Map();
  const steps = [
    (p) => (e) => p.number !== null && e.employee_number === p.number,
    (p) => (e) => pairs.has(p.number) && e.employee_number === pairs.get(p.number),
    (p) => (e) => !pairs.has(p.number) && plainName(e.name) === plainName(p.name),
  ];
  for (const step of steps) {
    for (const person of people) {
      if (result.has(person)) continue;
      const employee = find(step(person));
      if (employee) result.set(person, employee);
    }
  }
  return result;
}

const PRIVATE = new BlockList();
PRIVATE.addSubnet("127.0.0.0", 8);
PRIVATE.addSubnet("10.0.0.0", 8);
PRIVATE.addSubnet("172.16.0.0", 12);
PRIVATE.addSubnet("192.168.0.0", 16);

/** NIK KTP dan gaji tidak boleh lewat internet tanpa enkripsi. */
function requireSafeConnection({ host, ssl }) {
  const isNear =
    host === "localhost" ||
    host === "::1" ||
    (isIPv4(host) && PRIVATE.check(host));
  if (!isNear && !ssl) {
    throw new Error(
      "Database ini lewat internet tanpa enkripsi. Jalankan di server " +
        "database, atau isi DB_SSL=true kalau databasenya mendukung.",
    );
  }
}

async function insert(db, table, values) {
  const names = Object.keys(values);
  const [result] = await db.execute(
    `INSERT INTO ${table} (${names.join(", ")}) VALUES (${names.map(() => "?").join(", ")})`,
    Object.values(values).map((value) => value ?? null),
  );
  return result.insertId;
}

/** Hanya mengisi kolom yang masih kosong. */
async function fill(db, table, keys, values) {
  if (Object.values(values).every((value) => value === null)) return;
  const row = { ...keys, ...values };
  const names = Object.keys(row);
  await db.execute(
    `INSERT INTO ${table} (${names.join(", ")}) VALUES (${names.map(() => "?").join(", ")})
     ON DUPLICATE KEY UPDATE ${Object.keys(values)
       .map((name) => `${name} = COALESCE(${name}, VALUES(${name}))`)
       .join(", ")}`,
    Object.values(row),
  );
}

async function isEmpty(db, table, employeeId) {
  const [rows] = await db.execute(
    `SELECT 1 FROM ${table} WHERE employee_id = ? LIMIT 1`,
    [employeeId],
  );
  return rows.length === 0;
}

async function save(db, person, employee) {
  const id = employee.id;
  await db.execute(
    `UPDATE employees SET joined_on = COALESCE(joined_on, ?),
       employee_number = CASE WHEN employee_number LIKE 'KRY-%' THEN ? ELSE employee_number END,
       position = CASE WHEN position = ? THEN ? ELSE position END
     WHERE id = ?`,
    [
      person.joinedOn,
      person.number ?? employee.employee_number,
      NO_POSITION,
      person.position ?? employee.position,
      id,
    ],
  );
  await fill(db, "employee_profiles", { employee_id: id }, person.profile);
  for (const [kind, values] of Object.entries(person.addresses)) {
    await fill(db, "employee_addresses", { employee_id: id, kind }, values);
  }
  for (const [name, rows] of Object.entries(person.lists)) {
    const table = `employee_${name}`;
    if (rows.length === 0 || !(await isEmpty(db, table, id))) continue;
    for (const row of rows) await insert(db, table, { employee_id: id, ...row });
  }
  if (await isEmpty(db, "employee_contracts", id)) {
    for (const { addendum, ...contract } of person.contracts) {
      const contractId = await insert(db, "employee_contracts", {
        employee_id: id,
        ...contract,
      });
      if (addendum) {
        await insert(db, "employee_contracts", {
          employee_id: id,
          addendum_of: contractId,
          ...addendum,
        });
      }
    }
  }
}

async function main() {
  const { values: options, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      kode: { type: "string" },
      pasangan: { type: "string" },
      cek: { type: "boolean" },
      langsung: { type: "boolean" },
    },
  });
  if (options.langsung) acceptDefaults();
  const [file] = positionals;
  if (!file) throw new Error("Tulis lokasi file Excel setelah perintahnya.");

  const rows = readWorkbook(await readFile(file)).get(SHEET);
  if (!rows) throw new Error(`Lembar "${SHEET}" tidak ada di file itu.`);
  const titles = rows.get(2);
  for (const [column, title] of Object.entries(HEADERS)) {
    if (!String(titles?.get(Number(column)) ?? "").startsWith(title)) {
      throw new Error(`Kolom ${column} seharusnya berjudul "${title}".`);
    }
  }
  const people = [...rows]
    .filter(([row, cells]) => row > 2 && /[a-z]/i.test(cells.get(6) ?? ""))
    .map(([, cells]) => convert(cells));

  const connection = connectionOptions(process.env);
  // Mode --cek hanya membaca nama, NIK, dan jabatan dari database.
  if (!options.cek) requireSafeConnection(connection);
  const db = await mysql.createConnection(connection);
  try {
    const [companies] = await db.execute("SELECT id, code, name FROM companies");
    const [company, ...others] = companies.filter(
      ({ code }) => !options.kode || code === options.kode.toUpperCase(),
    );
    if (!company || others.length > 0) {
      const codes = companies.map(({ code }) => code).join(", ");
      throw new Error(`Tulis --kode dengan salah satu dari: ${codes}`);
    }
    console.log(`Perusahaan ${company.name}, database ${process.env.DB_NAME}.\n`);
    await db.beginTransaction();
    const [employees] = await db.execute(
      `SELECT id, employee_number, name, position FROM employees
       WHERE company_id = ? ORDER BY id${options.cek ? "" : " FOR UPDATE"}`,
      [company.id],
    );
    const matches = match(people, employees, parsePairs(options.pasangan));
    for (const person of people) {
      const employee = matches.get(person);
      console.log(
        employee
          ? `  ${person.name} -> ${employee.employee_number} ${employee.name}`
          : `  ${person.name} -> dilewati, tidak ada di database`,
      );
      if (!employee) continue;
      for (const problem of person.problems) console.log(`      cek: ${problem}`);
      if (
        person.position &&
        employee.position !== NO_POSITION &&
        plainName(employee.position) !== plainName(person.position)
      ) {
        console.log("      jabatan di web berbeda dengan Excel, tidak diubah");
      }
    }
    const matched = new Set([...matches.values()].map(({ id }) => id));
    for (const employee of employees) {
      if (matched.has(employee.id)) continue;
      console.log(`  ${employee.employee_number} ${employee.name} -> tidak ada di Excel`);
    }
    console.log(`\n${matches.size} dari ${people.length} karyawan di Excel cocok.`);
    if (options.cek) {
      console.log("Baru dicek. Tidak ada yang disimpan.");
      return;
    }
    const isSure = await ask(`Isi data ${matches.size} karyawan itu? (y/t)`, {
      fallback: options.langsung ? "y" : undefined,
      parse: parseYesNo,
    });
    if (!isSure) throw new Error("Dibatalkan.");
    for (const [person, employee] of matches) {
      try {
        await save(db, person, employee);
      } catch (error) {
        // Pesan database bisa memuat isi datanya, jadi hanya kodenya dicetak.
        throw new Error(`Data ${person.name} ditolak database (${error.code}).`);
      }
    }
    await db.commit();
    console.log(`\nSelesai. Data ${matches.size} karyawan tersimpan.`);
  } finally {
    await db.rollback();
    await db.end();
  }
}

await run(main);
