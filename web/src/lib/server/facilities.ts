import "server-only";
import type { PoolConnection } from "mysql2/promise";
import type {
  FacilityCategory,
  FacilityCondition,
  FacilityItem,
  FacilityUnit,
  LoanStatus,
} from "@/types/facility";
import { CATEGORIES, facilityIcon, MAX_STOCK } from "@/utils/facility";
import { shortDate } from "@/utils/format";
import { ApiError, invalid, number, text } from "./api";
import type { CurrentUser } from "./auth";
import { execute, query, transaction } from "./db";
import { addDays, isDate, localDate, toLocal } from "./time";

const MAX_AHEAD_DAYS = 365;

/** Peminjaman yang memakai barang, dari `start` sampai `end`. */
type Usage = { itemId: number; quantity: number; start: string; end: string };

async function listUsage(
  user: CurrentUser,
  today: string,
  db?: PoolConnection,
) {
  // Barang yang terlambat dianggap belum kembali sampai HR menerimanya.
  return query<Usage>(
    `SELECT l.item_id AS itemId, l.quantity, l.borrow_on AS start,
            IF(l.status = 'borrowed' AND l.return_on < ?, '9999-12-31',
               l.return_on) AS end
     FROM facility_loans l JOIN facility_items i ON i.id = l.item_id
     WHERE i.company_id = ? AND l.status IN ('approved', 'borrowed')`,
    [today, user.companyId],
    db,
  );
}

/** Unit paling banyak yang terpakai di satu hari pada rentang itu. */
function peakUsage(usage: Usage[], start: string, end: string) {
  const inRange = usage.filter((item) => item.start <= end && item.end >= start);
  const days = [
    start,
    ...inRange.map((item) => item.start).filter((day) => day > start),
  ];
  return Math.max(
    ...days.map((day) =>
      inRange
        .filter((item) => item.start <= day && item.end >= day)
        .reduce((sum, item) => sum + item.quantity, 0),
    ),
  );
}

type Units = { total: number; broken: number; service: number };

/** Jumlah unit. Barang lama tanpa data unit memakai stok dan kondisinya. */
function countUnits(
  { stock, condition }: { stock: number; condition: FacilityCondition },
  units: Units | undefined,
) {
  const { total, broken, service } = units ?? {
    total: stock,
    broken: condition === "broken" ? stock : 0,
    service: condition === "service" ? stock : 0,
  };
  return {
    stock: total,
    usable: total - broken,
    service,
    hasUnits: units !== undefined,
  };
}

/** Barang yang masih ada, dengan jumlah yang tersedia hari ini. */
export async function listItems(user: CurrentUser): Promise<FacilityItem[]> {
  const today = localDate(new Date(), user.timezone);
  const [items, units, usage] = await Promise.all([
    query<
      Pick<FacilityItem, "id" | "name" | "category" | "brand" | "model"> & {
        photo: string | null;
        stock: number;
        condition: FacilityCondition;
      }
    >(
      `SELECT id, name, category, brand, model, stock,
              item_condition AS \`condition\`,
              CONCAT('/peminjaman/barang/foto/', id, '?v=',
                     LEFT(MD5(photo_path), 8)) AS photo
       FROM facility_items WHERE company_id = ? AND is_active
       ORDER BY name, id`,
      [user.companyId],
    ),
    query<Units & { itemId: number }>(
      `SELECT item_id AS itemId, COUNT(*) AS total,
              COUNT(IF(unit_condition = 'broken', 1, NULL)) AS broken,
              COUNT(IF(unit_condition = 'service', 1, NULL)) AS service
       FROM facility_units WHERE company_id = ? AND is_active
       GROUP BY item_id`,
      [user.companyId],
    ),
    listUsage(user, today),
  ]);
  return items.map(({ condition, stock, ...item }) => {
    const counts = countUnits(
      { stock, condition },
      units.find(({ itemId }) => itemId === item.id),
    );
    const used = peakUsage(
      usage.filter(({ itemId }) => itemId === item.id),
      today,
      today,
    );
    return { ...item, ...counts, available: Math.max(0, counts.usable - used) };
  });
}

export const UNIT = `id, unit_number AS number, serial_number AS serial, color,
  unit_condition AS \`condition\``;

/** Mengunci satu barang, supaya unit terakhir tidak diberikan ke dua orang. */
export async function lockItem(
  user: CurrentUser,
  id: number,
  db: PoolConnection,
) {
  const [item] = await query<{
    id: number;
    name: string;
    stock: number;
    condition: FacilityCondition;
  }>(
    `SELECT id, name, stock, item_condition AS \`condition\`
     FROM facility_items WHERE id = ? AND company_id = ? AND is_active
     FOR UPDATE`,
    [id, user.companyId],
    db,
  );
  if (!item) throw new ApiError(404, "not_found", "Barang tidak ditemukan.");
  // Dibaca sambil dikunci, supaya selalu yang terbaru di dalam transaksi.
  const units = await query<FacilityUnit>(
    `SELECT ${UNIT} FROM facility_units
     WHERE item_id = ? AND is_active ORDER BY unit_number FOR UPDATE`,
    [id],
    db,
  );
  const counted = (condition: FacilityCondition) =>
    units.filter((unit) => unit.condition === condition).length;
  const { usable } = countUnits(
    item,
    units.length > 0
      ? {
          total: units.length,
          broken: counted("broken"),
          service: counted("service"),
        }
      : undefined,
  );
  return { id: item.id, name: item.name, usable, units };
}

/** Menolak kalau unitnya tidak cukup di rentang tanggal itu. */
export async function checkStock(
  user: CurrentUser,
  item: Awaited<ReturnType<typeof lockItem>>,
  loan: { quantity: number; borrowOn: string; returnOn: string },
  db: PoolConnection,
) {
  if (item.usable === 0) {
    throw invalid(`${item.name} sedang rusak, belum bisa dipinjam`);
  }
  if (loan.quantity > item.usable) {
    throw invalid(`${item.name} hanya ada ${item.usable} unit`);
  }
  const usage = await listUsage(user, localDate(new Date(), user.timezone), db);
  const free =
    item.usable -
    peakUsage(
      usage.filter(({ itemId }) => itemId === item.id),
      loan.borrowOn,
      loan.returnOn,
    );
  if (loan.quantity > free) {
    const when =
      loan.borrowOn === loan.returnOn
        ? shortDate(loan.borrowOn)
        : `${shortDate(loan.borrowOn)} sampai ${shortDate(loan.returnOn)}`;
    throw invalid(
      free > 0
        ? `${item.name} hanya tersisa ${free} unit untuk ${when}`
        : `${item.name} sudah dipinjam semua untuk ${when}`,
    );
  }
}

/** Barang yang bisa dipinjam dan peminjaman milik sendiri. */
export async function listFacilities(user: CurrentUser) {
  const today = localDate(new Date(), user.timezone);
  const [items, loans] = await Promise.all([
    listItems(user),
    query<{
      id: number;
      name: string;
      category: FacilityCategory;
      quantity: number;
      borrowOn: string;
      returnOn: string;
      purpose: string;
      status: LoanStatus;
      reviewNote: string | null;
      created_at: Date;
      reviewed_at: Date | null;
      handed_at: Date | null;
      returned_at: Date | null;
    }>(
      `SELECT l.id, i.name, i.category, l.quantity, l.borrow_on AS borrowOn,
              l.return_on AS returnOn, l.purpose, l.status,
              l.review_note AS reviewNote, l.created_at, l.reviewed_at,
              l.handed_at, l.returned_at
       FROM facility_loans l JOIN facility_items i ON i.id = l.item_id
       WHERE l.employee_id = ? ORDER BY l.id DESC LIMIT 50`,
      [user.employeeId],
    ),
  ]);
  const local = (date: Date | null) => date && toLocal(date, user.timezone);
  return {
    items: items
      .filter(({ usable }) => usable > 0)
      .map(({ id, name, category, usable, available }) => ({
        id,
        name,
        category: CATEGORIES[category],
        icon: facilityIcon(name, category),
        stock: usable,
        available,
      })),
    loans: loans.map(
      ({
        category,
        created_at,
        reviewed_at,
        handed_at,
        returned_at,
        ...loan
      }) => ({
        ...loan,
        icon: facilityIcon(loan.name, category),
        isLate: loan.status === "borrowed" && loan.returnOn < today,
        submittedAt: local(created_at),
        reviewedAt: local(reviewed_at),
        handedAt: local(handed_at),
        returnedAt: local(returned_at),
      }),
    ),
  };
}

export async function requestLoan(
  user: CurrentUser,
  input: Record<string, unknown>,
) {
  const itemId = number(input.itemId, "Pilih barangnya", 1, 4_294_967_295);
  const quantity = number(input.quantity, "Isi jumlahnya", 1, MAX_STOCK);
  if (!Number.isInteger(quantity)) throw invalid("Isi jumlahnya");
  const purpose = text(input.purpose, "Isi keperluannya", 200);
  const { borrowOn, returnOn } = input;
  const today = localDate(new Date(), user.timezone);
  if (!isDate(borrowOn)) throw invalid("Pilih tanggal pinjam");
  if (!isDate(returnOn)) throw invalid("Pilih rencana kembali");
  if (borrowOn < today) throw invalid("Tanggal pinjam sudah lewat");
  if (returnOn < borrowOn) {
    throw invalid("Rencana kembali harus setelah tanggal pinjam");
  }
  if (returnOn > addDays(today, MAX_AHEAD_DAYS)) {
    throw invalid("Rencana kembali paling lama setahun lagi");
  }
  await transaction(async (db) => {
    const item = await lockItem(user, itemId, db);
    await checkStock(user, item, { quantity, borrowOn, returnOn }, db);
    await execute(
      `INSERT INTO facility_loans
         (employee_id, item_id, quantity, borrow_on, return_on, purpose,
          created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [user.employeeId, itemId, quantity, borrowOn, returnOn, purpose, new Date()],
      db,
    );
  });
  return listFacilities(user);
}

/** Bisa dibatalkan selama barangnya belum diterima. */
export async function cancelLoan(user: CurrentUser, id: number) {
  const { affectedRows } = await execute(
    `UPDATE facility_loans SET status = 'cancelled'
     WHERE id = ? AND employee_id = ? AND status IN ('pending', 'approved')`,
    [id, user.employeeId],
  );
  if (affectedRows === 0) {
    throw new ApiError(
      409,
      "reviewed",
      "Pinjaman ini sudah diproses, jadi tidak bisa dibatalkan.",
    );
  }
  return listFacilities(user);
}
