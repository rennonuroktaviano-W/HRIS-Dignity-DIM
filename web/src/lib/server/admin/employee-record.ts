import "server-only";
import type { PoolConnection } from "mysql2/promise";
import {
  CONTRACT_FIELDS,
  EMPLOYMENT,
  sectionOf,
  type Contract,
  type ContractType,
  type EmployeeRecord,
  type Field,
  type GroupKey,
  type ListKey,
  type Row,
  type SectionKey,
  type Value,
} from "@/utils/employee-record";
import { amountOf, MAX_AMOUNT } from "@/utils/payroll";
import { ApiError, choice, invalid, number } from "../api";
import type { CurrentUser } from "../auth";
import { execute, isDuplicate, query, transaction } from "../db";
import { isDate, localDate } from "../time";
import { parseId } from "./id";

const LISTS: Record<ListKey, { table: string; order: string }> = {
  families: { table: "employee_families", order: "id" },
  educations: { table: "employee_educations", order: "level DESC, id" },
  increments: { table: "employee_increments", order: "year DESC" },
  assets: { table: "employee_assets", order: "id" },
};

const notFound = () =>
  new ApiError(404, "not_found", "Karyawan tidak ditemukan.");

/** Kontrak terbaru lebih dulu. Yang tanpa tanggal dianggap paling lama. */
const NEWEST = "start_on IS NULL, start_on DESC, sequence DESC, id DESC";

/** Data lengkap seorang karyawan. Hak aksesnya diperiksa oleh pemanggil. */
export async function employeeRecord(id: number): Promise<EmployeeRecord> {
  const rowsOf = (key: ListKey) =>
    query<Row>(
      `SELECT * FROM ${LISTS[key].table} WHERE employee_id = ? ORDER BY ${LISTS[key].order}`,
      [id],
    );
  const [
    [profile],
    addresses,
    [exit],
    contracts,
    families,
    educations,
    increments,
    assets,
  ] = await Promise.all([
    query<Row>("SELECT * FROM employee_profiles WHERE employee_id = ?", [id]),
    query<Row>("SELECT * FROM employee_addresses WHERE employee_id = ?", [id]),
    query<Row>("SELECT * FROM employee_exits WHERE employee_id = ?", [id]),
    query<Row>(
      `SELECT * FROM employee_contracts WHERE employee_id = ? ORDER BY ${NEWEST}`,
      [id],
    ),
    rowsOf("families"),
    rowsOf("educations"),
    rowsOf("increments"),
    rowsOf("assets"),
  ]);
  const addressOf = (kind: string) =>
    addresses.find((row) => row.kind === kind) ?? {};
  return {
    groups: {
      profile: profile ?? {},
      ktp: addressOf("ktp"),
      domicile: addressOf("domicile"),
      exit: exit ?? {},
    },
    lists: { families, educations, increments, assets },
    contracts: contracts.map(toContract),
  };
}

const toContract = (row: Row): Contract => ({
  id: Number(row.id),
  addendumOf: row.addendum_of as number | null,
  type: row.type as ContractType,
  sequence: row.sequence as number | null,
  values: Object.fromEntries(
    CONTRACT_FIELDS.map(({ name }) => [name, row[name]]),
  ),
});

/** Membaca satu isian. Isian kosong menjadi null. */
function readField(field: Field, input: unknown, today: string): Value {
  if (field.kind === "check") return input === "on" ? 1 : 0;
  const { label } = field;
  const raw = typeof input === "string" ? input.trim() : "";
  if (!raw) {
    if (field.isRequired) throw invalid(`${label} wajib diisi`);
    return null;
  }
  switch (field.kind) {
    case "text":
      if (raw.length > field.max) {
        throw invalid(`${label} paling panjang ${field.max} huruf`);
      }
      return raw;
    case "digits": {
      const digits = raw.replace(/[\s.-]/g, "");
      const [min, max] = field.length;
      if (!/^\d+$/.test(digits) || digits.length < min || digits.length > max) {
        throw invalid(
          `${label} harus ${min === max ? min : `${min} sampai ${max}`} angka`,
        );
      }
      return digits;
    }
    case "phone": {
      const phone = raw.replace(/[\s().-]/g, "");
      if (!/^\+?\d{8,15}$/.test(phone)) throw invalid(`${label} belum benar`);
      return phone;
    }
    case "email":
      if (raw.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)) {
        throw invalid(`${label} belum benar`);
      }
      return raw;
    case "date":
      if (!isDate(raw)) throw invalid(`${label} belum benar`);
      if (field.isPast && raw > today) {
        throw invalid(`${label} belum terjadi`);
      }
      return raw;
    case "money":
      if (!/^[\d.]+$/.test(raw)) throw invalid(`${label} harus angka`);
      return number(amountOf(raw), `${label} terlalu besar`, 0, MAX_AMOUNT);
    case "number": {
      const value = number(
        field.hasDecimals ? raw.replace(",", ".") : raw,
        `${label} harus antara ${field.min} dan ${field.max}`,
        field.min,
        field.max,
      );
      if (!field.hasDecimals && !Number.isInteger(value)) {
        throw invalid(`${label} harus angka bulat`);
      }
      return value;
    }
    case "choice":
      return choice(raw, Object.keys(field.options), `${label} tidak dikenal`);
  }
}

export const readGroup = (
  form: FormData,
  prefix: string,
  fields: readonly Field[],
  today: string,
): Row =>
  Object.fromEntries(
    fields.map((field) => [
      field.name,
      readField(field, form.get(`${prefix}.${field.name}`), today),
    ]),
  );

/** Baris yang seluruhnya kosong dilewati. */
function readRows(
  form: FormData,
  { key, fields, max }: { key: ListKey; fields: Field[]; max: number },
  today: string,
): Row[] {
  const columns = fields.map((field) => form.getAll(`${key}.${field.name}`));
  const count = columns[0].length;
  if (count > max || columns.some((column) => column.length !== count)) {
    throw invalid("Isian tidak lengkap. Muat ulang halaman ini, ya.");
  }
  return Array.from({ length: count }, (_, index) => index)
    .filter((index) => columns.some((column) => column[index] !== ""))
    .map((index) =>
      Object.fromEntries(
        fields.map((field, column) => [
          field.name,
          readField(field, columns[column][index], today),
        ]),
      ),
    );
}

/** Mengunci karyawan supaya dua HR tidak menyimpan bersamaan. */
async function lockEmployee(user: CurrentUser, id: number, db: PoolConnection) {
  const [found] = await query(
    "SELECT id FROM employees WHERE id = ? AND company_id = ? FOR UPDATE",
    [id, user.companyId],
    db,
  );
  if (!found) throw notFound();
}

// Nama kolom di bawah selalu berasal dari definisi isian, bukan dari browser.
const marks = (values: Row) =>
  Object.keys(values)
    .map(() => "?")
    .join(", ");

export async function insertRow(table: string, values: Row, db: PoolConnection) {
  return execute(
    `INSERT INTO ${table} (${Object.keys(values).join(", ")}) VALUES (${marks(values)})`,
    Object.values(values),
    db,
  );
}

async function saveGroup(
  key: GroupKey,
  employeeId: number,
  values: Row,
  db: PoolConnection,
) {
  const names = Object.keys(values);
  const isAddress = key === "ktp" || key === "domicile";
  const table = isAddress ? "employee_addresses" : `employee_${key}s`;
  const row = { employee_id: employeeId, ...(isAddress && { kind: key }), ...values };
  await execute(
    `INSERT INTO ${table} (${Object.keys(row).join(", ")}) VALUES (${marks(row)})
     ON DUPLICATE KEY UPDATE ${names.map((name) => `${name} = VALUES(${name})`).join(", ")}${
       key === "profile" ? ", updated_at = UTC_TIMESTAMP()" : ""
     }`,
    Object.values(row),
    db,
  );
}

export async function saveSection(
  user: CurrentUser,
  id: number,
  key: SectionKey,
  form: FormData,
) {
  const today = localDate(new Date(), user.timezone);
  const { groups, lists } = sectionOf(key);
  const isSame = form.get("sameAddress") === "on";
  const groupValues = groups.map((group) => {
    // Alamat domisili yang sama tetap disimpan, supaya mudah dicari.
    const prefix = group.key === "domicile" && isSame ? "ktp" : group.key;
    return [group.key, readGroup(form, prefix, group.fields, today)] as const;
  });
  const listValues = lists.map(
    (list) => [list.key, readRows(form, list, today)] as const,
  );
  try {
    await transaction(async (db) => {
      await lockEmployee(user, id, db);
      for (const [group, values] of groupValues) {
        await saveGroup(group, id, values, db);
      }
      for (const [list, rows] of listValues) {
        const { table } = LISTS[list];
        await execute(`DELETE FROM ${table} WHERE employee_id = ?`, [id], db);
        for (const row of rows) {
          await insertRow(table, { employee_id: id, ...row }, db);
        }
      }
    });
  } catch (error) {
    if (isDuplicate(error)) throw invalid("Ada tahun yang ditulis dua kali");
    throw error;
  }
}

/** Status karyawan mengikuti kontrak terbaru yang sudah mulai. */
async function followContract(
  employeeId: number,
  today: string,
  db: PoolConnection,
) {
  const [latest] = await query<Row>(
    `SELECT type FROM employee_contracts
     WHERE employee_id = ? AND addendum_of IS NULL
       AND (start_on IS NULL OR start_on <= ?)
     ORDER BY ${NEWEST} LIMIT 1`,
    [employeeId, today],
    db,
  );
  if (latest) {
    await saveGroup("profile", employeeId, { employment_status: latest.type }, db);
  }
}

/** Menambah atau mengubah kontrak. `contractId` kosong berarti baru. */
export async function saveContract(
  user: CurrentUser,
  employeeId: number,
  contractId: number | null,
  form: FormData,
) {
  const today = localDate(new Date(), user.timezone);
  const values = readGroup(form, "contract", CONTRACT_FIELDS, today);
  if (
    values.start_on !== null &&
    values.end_on !== null &&
    values.end_on < values.start_on
  ) {
    throw invalid("Tanggal selesai lebih awal dari tanggal mulai");
  }
  const parentId = form.get("addendumOf") ? parseId(form.get("addendumOf")) : null;
  await transaction(async (db) => {
    await lockEmployee(user, employeeId, db);
    const [saved] = contractId
      ? await query<Row>(
          "SELECT addendum_of, type FROM employee_contracts WHERE id = ? AND employee_id = ?",
          [contractId, employeeId],
          db,
        )
      : [];
    if (contractId && !saved) throw invalid("Kontrak tidak ditemukan");
    const addendumOf = saved ? saved.addendum_of : parentId;
    const kind: Row = {};
    if (addendumOf === null) {
      const sequence = form.get("sequence");
      kind.type = choice(
        form.get("type"),
        Object.keys(EMPLOYMENT) as ContractType[],
        "Pilih jenisnya",
      );
      kind.sequence =
        kind.type === "contract" && sequence
          ? Math.trunc(number(sequence, "Kontrak ke berapa harus 1 sampai 99", 1, 99))
          : null;
    } else if (!saved) {
      const [parent] = await query<Row>(
        `SELECT type FROM employee_contracts
         WHERE id = ? AND employee_id = ? AND addendum_of IS NULL`,
        [addendumOf, employeeId],
        db,
      );
      if (!parent) throw invalid("Kontrak yang diubah tidak ditemukan");
      kind.type = parent.type;
      kind.addendum_of = addendumOf;
    }
    const row = { ...kind, ...values };
    if (contractId) {
      await execute(
        `UPDATE employee_contracts SET ${Object.keys(row)
          .map((name) => `${name} = ?`)
          .join(", ")} WHERE id = ?`,
        [...Object.values(row), contractId],
        db,
      );
      if (addendumOf === null) {
        await execute(
          "UPDATE employee_contracts SET type = ? WHERE addendum_of = ?",
          [row.type, contractId],
          db,
        );
      }
    } else {
      await insertRow("employee_contracts", { employee_id: employeeId, ...row }, db);
    }
    await followContract(employeeId, today, db);
  });
}

/** Addendum dari kontrak ini ikut terhapus. */
export async function deleteContract(
  user: CurrentUser,
  employeeId: number,
  contractId: number,
) {
  await transaction(async (db) => {
    await lockEmployee(user, employeeId, db);
    const { affectedRows } = await execute(
      "DELETE FROM employee_contracts WHERE id = ? AND employee_id = ?",
      [contractId, employeeId],
      db,
    );
    if (affectedRows === 0) throw invalid("Kontrak tidak ditemukan");
    await followContract(
      employeeId,
      localDate(new Date(), user.timezone),
      db,
    );
  });
}
