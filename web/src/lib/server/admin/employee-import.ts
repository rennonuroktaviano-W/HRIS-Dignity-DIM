import "server-only";
import type { PoolConnection } from "mysql2/promise";
import type { ImportPreview } from "@/types/employee-import";
import type { Row } from "@/utils/employee-record";
import { invalid } from "../api";
import type { CurrentUser } from "../auth";
import { execute, isDuplicate, query, transaction } from "../db";
import { registerNames } from "../org-names.mjs";
import { readPeople, type ExcelPerson } from "./employee-excel";
import { insertRow } from "./employee-record";

const MAX_MB = 5;
/** Isi pengganti dari `db:impor` saat data aslinya belum ada. */
const NO_POSITION = "Karyawan";
const NO_NUMBER = /^KRY-/;

type Employee = { id: number; number: string; name: string; position: string };

const plain = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

const wordsOf = (name: string) =>
  plain(name.split(",")[0]).split(/[^a-z]+/).filter(Boolean);

/** Setiap kata di nama pendek menjadi awal kata di nama panjang. */
const isShortFor = (short: string, long: string) => {
  const parts = wordsOf(short);
  const words = wordsOf(long);
  return (
    parts.length > 0 &&
    parts.every((part) => words.some((word) => word.startsWith(part)))
  );
};

async function readFile(form: FormData) {
  const file = form.get("file");
  if (!(file instanceof File)) throw invalid("Pilih file Excel dulu.");
  if (file.size === 0 || file.size > MAX_MB * 1024 * 1024) {
    throw invalid(`Ukuran file paling besar ${MAX_MB} MB.`, "file_size");
  }
  return readPeople(Buffer.from(await file.arrayBuffer()));
}

const listEmployees = (user: CurrentUser, db?: PoolConnection) =>
  query<Employee>(
    `SELECT id, employee_number AS number, name, position FROM employees
     WHERE company_id = ? ORDER BY name, id${db ? " FOR UPDATE" : ""}`,
    [user.companyId],
    db,
  );

/** Pasangan yang pasti: NIK sama, atau nama sama dan hanya ada satu. */
function matchExact(people: ExcelPerson[], employees: Employee[]) {
  const matches = new Map<number, Employee>();
  const taken = new Set<number>();
  const tests: ((person: ExcelPerson, employee: Employee) => boolean)[] = [
    (person, employee) => person.number === employee.number,
    (person, employee) => plain(person.name) === plain(employee.name),
  ];
  for (const isSame of tests) {
    for (const person of people) {
      if (matches.has(person.row)) continue;
      const found = employees.filter((employee) => isSame(person, employee));
      if (found.length !== 1 || taken.has(found[0].id)) continue;
      const [employee] = found;
      if (people.filter((other) => isSame(other, employee)).length !== 1) continue;
      matches.set(person.row, employee);
      taken.add(employee.id);
    }
  }
  return matches;
}

/** Membaca Excel dan mencocokkan namanya. Belum menyimpan apa pun. */
export async function previewImport(
  user: CurrentUser,
  form: FormData,
): Promise<ImportPreview> {
  const people = await readFile(form);
  const employees = await listEmployees(user);
  const matches = matchExact(people, employees);
  const matched = new Set([...matches.values()].map(({ id }) => id));
  const candidates = employees.filter(({ id }) => !matched.has(id));
  return {
    people: people.map(({ row, name, position, problems }) => {
      const similar = matches.has(row)
        ? []
        : candidates.filter((employee) => isShortFor(employee.name, name));
      return {
        row,
        name,
        position,
        matchedId: matches.get(row)?.id ?? null,
        suggestedId: similar.length === 1 ? similar[0].id : null,
        problems,
      };
    }),
    candidates: candidates.map(({ id, name, number }) => ({ id, name, number })),
  };
}

/** Pasangan pilihan HR: nomor baris Excel dan ID karyawan. */
function readPairs(form: FormData): [number, number][] {
  try {
    const pairs: unknown = JSON.parse(String(form.get("pairs")));
    if (
      Array.isArray(pairs) &&
      pairs.every(
        (pair) =>
          Array.isArray(pair) && pair.length === 2 && pair.every(Number.isInteger),
      )
    ) {
      return pairs as [number, number][];
    }
  } catch {}
  throw invalid("Pilihan pasangannya tidak terbaca. Muat ulang halaman ini, ya.");
}

/** Mengisi data yang masih kosong. Yang sudah diisi HR tidak ditimpa. */
export async function importEmployees(user: CurrentUser, form: FormData) {
  const people = await readFile(form);
  const pairs = readPairs(form);
  return transaction(async (db) => {
    const employees = await listEmployees(user, db);
    const matches = matchExact(people, employees);
    for (const [row, id] of pairs) {
      const employee = employees.find((item) => item.id === id);
      const isTaken = [...matches.values()].some((item) => item.id === id);
      if (
        !employee ||
        isTaken ||
        matches.has(row) ||
        !people.some((person) => person.row === row)
      ) {
        throw invalid("Daftar karyawannya sudah berubah. Pilih ulang filenya, ya.");
      }
      matches.set(row, employee);
    }
    if (matches.size === 0) throw invalid("Belum ada karyawan yang cocok.");
    for (const person of people) {
      const employee = matches.get(person.row);
      if (employee) await savePerson(person, employee, db);
    }
    await registerNames(db, user.companyId);
    return { saved: matches.size };
  });
}

async function savePerson(
  person: ExcelPerson,
  { id, number, position }: Employee,
  db: PoolConnection,
) {
  try {
    await execute(
      `UPDATE employees SET employee_number = ?, position = ?,
         joined_on = COALESCE(joined_on, ?) WHERE id = ?`,
      [
        NO_NUMBER.test(number) ? (person.number ?? number) : number,
        position === NO_POSITION ? (person.position ?? position) : position,
        person.joinedOn,
        id,
      ],
      db,
    );
  } catch (error) {
    if (isDuplicate(error)) {
      throw invalid(`NIK ${person.name} sudah dipakai karyawan lain.`);
    }
    throw error;
  }
  await fill("employee_profiles", { employee_id: id }, person.profile, db);
  for (const [kind, values] of Object.entries(person.addresses)) {
    await fill("employee_addresses", { employee_id: id, kind }, values, db);
  }
  for (const [name, rows] of Object.entries(person.lists)) {
    const table = `employee_${name}`;
    if (rows.length === 0 || !(await isEmpty(table, id, db))) continue;
    for (const row of rows) await insertRow(table, { employee_id: id, ...row }, db);
  }
  if (!(await isEmpty("employee_contracts", id, db))) return;
  for (const { values, addendum } of person.contracts) {
    const { insertId } = await insertRow(
      "employee_contracts",
      { employee_id: id, ...values },
      db,
    );
    if (addendum) {
      await insertRow(
        "employee_contracts",
        { employee_id: id, addendum_of: insertId, type: values.type, ...addendum },
        db,
      );
    }
  }
}

/** Hanya mengisi kolom yang masih kosong. */
async function fill(table: string, keys: Row, values: Row, db: PoolConnection) {
  if (Object.values(values).every((value) => value === null)) return;
  const row = { ...keys, ...values };
  await execute(
    `INSERT INTO ${table} (${Object.keys(row).join(", ")})
     VALUES (${Object.keys(row).map(() => "?").join(", ")})
     ON DUPLICATE KEY UPDATE ${Object.keys(values)
       .map((name) => `${name} = COALESCE(${name}, VALUES(${name}))`)
       .join(", ")}`,
    Object.values(row),
    db,
  );
}

async function isEmpty(table: string, employeeId: number, db: PoolConnection) {
  const rows = await query(
    `SELECT employee_id FROM ${table} WHERE employee_id = ? LIMIT 1`,
    [employeeId],
    db,
  );
  return rows.length === 0;
}
