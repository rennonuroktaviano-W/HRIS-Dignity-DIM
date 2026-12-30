import "server-only";
import type { PoolConnection } from "mysql2/promise";
import type {
  FacilityCategory,
  FacilityCondition,
  FacilityUnit,
} from "@/types/facility";
import type { Row } from "@/utils/employee-record";
import {
  CATEGORIES,
  ITEM_FIELDS,
  MAX_UNITS,
  PURCHASE_FIELDS,
  unitFields,
} from "@/utils/facility";
import { ApiError, choice, invalid, text } from "../api";
import type { CurrentUser } from "../auth";
import { execute, isDuplicate, query, transaction } from "../db";
import { lockItem, UNIT } from "../facilities";
import { localDate } from "../time";
import { removeUpload, saveUpload } from "../uploads";
import { readGroup } from "./employee-record";
import { parseId } from "./id";

const DETAILS = [...ITEM_FIELDS, ...PURCHASE_FIELDS];

/** Nama kolomnya selalu dari definisi isian, bukan dari browser. */
const DETAIL_COLUMNS = DETAILS.map(({ name }) => name);

export type ItemDetail = {
  id: number;
  name: string;
  category: FacilityCategory;
  photo: string | null;
  /** Stok sebelum unitnya diisi satu per satu. */
  stock: number;
  condition: FacilityCondition;
  details: Row;
  units: (FacilityUnit & {
    /** Yang sedang memegang unit ini. */
    holder: { id: number; name: string; returnOn: string } | null;
  })[];
};

/** Data lengkap satu barang, termasuk harga beli yang hanya untuk HR. */
export async function findItem(
  user: CurrentUser,
  id: number,
): Promise<ItemDetail | null> {
  const [[item], units, held] = await Promise.all([
    query<Row>(
      `SELECT id, name, category, stock, item_condition AS \`condition\`,
              LEFT(MD5(photo_path), 8) AS photoVersion,
              ${DETAIL_COLUMNS.join(", ")}
       FROM facility_items WHERE id = ? AND company_id = ? AND is_active`,
      [id, user.companyId],
    ),
    query<FacilityUnit>(
      `SELECT ${UNIT} FROM facility_units
       WHERE item_id = ? AND company_id = ? AND is_active
       ORDER BY unit_number`,
      [id, user.companyId],
    ),
    query<{ unitId: number; id: number; name: string; returnOn: string }>(
      `SELECT x.unit_id AS unitId, e.id, e.name, l.return_on AS returnOn
       FROM facility_loan_units x
       JOIN facility_loans l ON l.id = x.loan_id AND l.status = 'borrowed'
       JOIN employees e ON e.id = l.employee_id
       WHERE l.item_id = ? AND e.company_id = ?`,
      [id, user.companyId],
    ),
  ]);
  if (!item) return null;
  return {
    id,
    name: String(item.name),
    category: item.category as FacilityCategory,
    photo: item.photoVersion
      ? `/peminjaman/barang/foto/${id}?v=${item.photoVersion}`
      : null,
    stock: Number(item.stock),
    condition: item.condition as FacilityCondition,
    details: Object.fromEntries(
      DETAIL_COLUMNS.map((name) => [name, item[name]]),
    ),
    units: units.map((unit) => {
      const holder = held.find(({ unitId }) => unitId === unit.id);
      return {
        ...unit,
        holder: holder
          ? { id: holder.id, name: holder.name, returnOn: holder.returnOn }
          : null,
      };
    }),
  };
}

export async function itemPhotoPath(user: CurrentUser, id: number) {
  const [item] = await query<{ path: string | null }>(
    "SELECT photo_path AS path FROM facility_items WHERE id = ? AND company_id = ?",
    [id, user.companyId],
  );
  return item?.path ?? null;
}

type UnitInput = { id: number | null; values: Row };

function readUnits(
  form: FormData,
  category: FacilityCategory,
  today: string,
): UnitInput[] {
  const fields = unitFields(category);
  const ids = form.getAll("unit.id");
  const columns = fields.map(({ name }) => form.getAll(`unit.${name}`));
  if (columns.some((column) => column.length !== ids.length)) {
    throw invalid("Isian tidak lengkap. Muat ulang halaman ini, ya.");
  }
  if (ids.length === 0) throw invalid("Isi minimal satu unit");
  if (ids.length > MAX_UNITS) throw invalid(`Paling banyak ${MAX_UNITS} unit`);
  const units = ids.map((id, index) => {
    const row = new FormData();
    fields.forEach(({ name }, column) =>
      row.set(`unit.${name}`, columns[column][index]),
    );
    try {
      return {
        id: id ? parseId(id) : null,
        values: readGroup(row, "unit", fields, today),
      };
    } catch (error) {
      if (error instanceof ApiError) {
        throw invalid(`Unit ${index + 1}: ${error.message}`);
      }
      throw error;
    }
  });
  for (const [name, label] of UNIQUE) {
    const seen = new Set<string>();
    for (const { values } of units) {
      const value = values[name] && String(values[name]).toLowerCase();
      if (!value) continue;
      if (seen.has(value)) {
        throw invalid(`${label} ${values[name]} ditulis dua kali`);
      }
      seen.add(value);
    }
  }
  return units;
}

const UNIQUE = [
  ["unit_number", "Nomor barang"],
  ["serial_number", "Serial number"],
] as const;

/** Nomor barang dan serial number tidak boleh kembar di satu perusahaan. */
async function checkUnique(
  user: CurrentUser,
  itemId: number,
  units: UnitInput[],
  db: PoolConnection,
) {
  for (const [column, label] of UNIQUE) {
    const values = units
      .map((unit) => unit.values[column])
      .filter((value) => value !== null);
    if (values.length === 0) continue;
    const [taken] = await query<{ value: string; item: string }>(
      `SELECT u.${column} AS value, i.name AS item
       FROM facility_units u JOIN facility_items i ON i.id = u.item_id
       WHERE u.company_id = ? AND u.is_active AND u.item_id <> ?
         AND u.${column} IN (${values.map(() => "?").join(", ")}) LIMIT 1`,
      [user.companyId, itemId, ...values],
      db,
    );
    if (taken) {
      throw invalid(`${label} ${taken.value} sudah dipakai ${taken.item}`);
    }
  }
}

/** Unit yang sedang dibawa karyawan harus kembali dulu sebelum diubah. */
async function checkBorrowed(
  item: Awaited<ReturnType<typeof lockItem>>,
  units: UnitInput[],
  db: PoolConnection,
) {
  const held = await query<{ id: number; number: string; name: string }>(
    `SELECT u.id, u.unit_number AS number, e.name
     FROM facility_loan_units x
     JOIN facility_units u ON u.id = x.unit_id
     JOIN facility_loans l ON l.id = x.loan_id AND l.status = 'borrowed'
     JOIN employees e ON e.id = l.employee_id
     WHERE u.item_id = ?`,
    [item.id],
    db,
  );
  for (const { id, number, name } of held) {
    const kept = units.find((unit) => unit.id === id);
    if (!kept) {
      throw invalid(`${number} masih dipinjam ${name}, jadi belum bisa dihapus`);
    }
    if (kept.values.unit_condition === "broken") {
      throw invalid(
        `${number} masih dipinjam ${name}. Terima kembali dulu, baru tandai rusak`,
      );
    }
  }
  const out = await unitsOut(item.id, db);
  const usable = units.filter(
    ({ values }) => values.unit_condition !== "broken",
  ).length;
  if (usable < out) throw invalid(`${out} unit masih dipinjam`);
}

/** Unit yang sedang berada di tangan karyawan. */
export async function unitsOut(itemId: number, db: PoolConnection) {
  const loans = await query<{ quantity: number }>(
    "SELECT quantity FROM facility_loans WHERE item_id = ? AND status = 'borrowed'",
    [itemId],
    db,
  );
  return loans.reduce((sum, { quantity }) => sum + quantity, 0);
}

/** Kondisi barang secara umum, dari unit yang paling baik. */
const overall = (units: UnitInput[]) =>
  (["good", "service"] as const).find((condition) =>
    units.some(({ values }) => values.unit_condition === condition),
  ) ?? "broken";

async function saveUnits(
  user: CurrentUser,
  itemId: number,
  units: UnitInput[],
  db: PoolConnection,
) {
  // Semua dilepas dulu, supaya nomor dua unit bisa saling ditukar. Yang tidak
  // dikirim lagi oleh HR tetap lepas dan hanya tersisa di riwayat.
  await execute(
    "UPDATE facility_units SET is_active = NULL WHERE item_id = ?",
    [itemId],
    db,
  );
  for (const { id, values } of units) {
    const columns = Object.keys(values);
    if (id === null) {
      await execute(
        `INSERT INTO facility_units (company_id, item_id, ${columns.join(", ")})
         VALUES (?, ?, ${columns.map(() => "?").join(", ")})`,
        [user.companyId, itemId, ...Object.values(values)],
        db,
      );
    } else {
      await execute(
        `UPDATE facility_units
         SET is_active = 1, ${columns.map((name) => `${name} = ?`).join(", ")}
         WHERE id = ? AND item_id = ?`,
        [...Object.values(values), id, itemId],
        db,
      );
    }
  }
}

/** Menambah atau mengubah barang beserta semua unitnya. */
export async function saveItem(
  user: CurrentUser,
  id: number | null,
  form: FormData,
): Promise<{ id: number }> {
  const today = localDate(new Date(), user.timezone);
  const name = text(form.get("name"), "Isi nama barangnya", 100);
  const category = choice(
    form.get("category"),
    Object.keys(CATEGORIES) as FacilityCategory[],
    "Pilih kategorinya",
  );
  const details = readGroup(form, "item", DETAILS, today);
  if (
    details.purchased_on !== null &&
    details.warranty_until !== null &&
    details.warranty_until < details.purchased_on
  ) {
    throw invalid("Garansinya berakhir sebelum tanggal beli");
  }
  const units = readUnits(form, category, today);
  const file = form.get("photo");
  const photo = file instanceof File ? await saveUpload(file, "barang") : null;
  const isPhotoChanged = photo !== null || form.get("removePhoto") === "on";
  let oldPhoto: string | null = null;
  try {
    const itemId = await transaction(async (db) => {
      const item = id === null ? null : await lockItem(user, id, db);
      if (item) {
        const known = new Set(item.units.map((unit) => unit.id));
        if (units.some((unit) => unit.id !== null && !known.has(unit.id))) {
          throw invalid("Data unitnya sudah berubah. Muat ulang halaman ini, ya.");
        }
        await checkBorrowed(item, units, db);
        oldPhoto = isPhotoChanged ? await itemPhotoPath(user, item.id) : null;
      } else if (units.some((unit) => unit.id !== null)) {
        throw invalid("Isian tidak lengkap. Muat ulang halaman ini, ya.");
      }
      const [same] = await query(
        `SELECT id FROM facility_items
         WHERE company_id = ? AND is_active AND name = ? AND id <> ?`,
        [user.companyId, name, id ?? 0],
        db,
      );
      if (same) throw invalid("Barang dengan nama itu sudah ada");
      await checkUnique(user, id ?? 0, units, db);
      const values: Row = {
        name,
        category,
        stock: units.length,
        item_condition: overall(units),
        ...details,
        ...(isPhotoChanged && { photo_path: photo }),
      };
      const columns = Object.keys(values);
      let saved = id;
      if (saved === null) {
        const { insertId } = await execute(
          `INSERT INTO facility_items (company_id, ${columns.join(", ")})
           VALUES (?, ${columns.map(() => "?").join(", ")})`,
          [user.companyId, ...Object.values(values)],
          db,
        );
        saved = insertId;
      } else {
        await execute(
          `UPDATE facility_items
           SET ${columns.map((column) => `${column} = ?`).join(", ")}
           WHERE id = ?`,
          [...Object.values(values), saved],
          db,
        );
      }
      await saveUnits(user, saved, units, db);
      return saved;
    });
    if (oldPhoto) await discard(oldPhoto);
    return { id: itemId };
  } catch (error) {
    if (photo) await discard(photo);
    if (isDuplicate(error)) {
      throw invalid("Nomor barang atau serial number sudah dipakai barang lain");
    }
    throw error;
  }
}

const discard = (path: string) =>
  removeUpload(path).catch((error) =>
    console.error("Foto barang belum terhapus", error),
  );

/** Riwayatnya tetap ada. Ditolak selama masih ada peminjaman yang berjalan. */
export async function deleteItem(user: CurrentUser, id: number) {
  await transaction(async (db) => {
    const item = await lockItem(user, id, db);
    const [active] = await query(
      `SELECT id FROM facility_loans
       WHERE item_id = ? AND status IN ('pending', 'approved', 'borrowed')
       LIMIT 1`,
      [id],
      db,
    );
    if (active) {
      throw invalid(`${item.name} masih punya peminjaman yang belum selesai`);
    }
    await execute(
      "UPDATE facility_items SET is_active = 0 WHERE id = ?",
      [id],
      db,
    );
    // Nomor dan serial numbernya boleh dipakai barang lain lagi.
    await execute(
      "UPDATE facility_units SET is_active = NULL WHERE item_id = ?",
      [id],
      db,
    );
  });
}
