import "server-only";
import type { PoolConnection } from "mysql2/promise";
import type {
  FacilityCategory,
  FacilityUnit,
  LoanStatus,
} from "@/types/facility";
import { CATEGORIES, LOAN } from "@/utils/facility";
import { longDate, shortDate } from "@/utils/format";
import { ApiError, invalid } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query, transaction } from "../db";
import { checkStock, lockItem, UNIT } from "../facilities";
import { decided, notify, withNote } from "../notifications";
import { localDate, toLocal } from "../time";
import { unitsOut } from "./facility-items";
import { type ListInput, listRequests } from "./requests";
import { readDecision } from "./review";

export type LoanRow = {
  id: number;
  name: string;
  picture: string | null;
  position: string;
  itemId: number;
  itemName: string;
  category: FacilityCategory;
  quantity: number;
  /** Nomor dan serial number unit yang diserahkan. */
  units: string | null;
  borrowOn: string;
  returnOn: string;
  purpose: string;
  status: LoanStatus;
  reviewNote: string | null;
  isLate: 0 | 1;
};

/** Unit yang diserahkan untuk peminjaman `l`, misalnya `LPT-001 (SN 8K21)`. */
const LOAN_UNITS = `(SELECT GROUP_CONCAT(
    CONCAT(u.unit_number, IF(u.serial_number IS NULL, '', CONCAT(' (SN ', u.serial_number, ')')))
    ORDER BY u.unit_number SEPARATOR ', ')
  FROM facility_loan_units x JOIN facility_units u ON u.id = x.unit_id
  WHERE x.loan_id = l.id)`;

/** Tabel `r` untuk `listRequests`, sudah berisi nama barangnya. */
const loansIn = (statuses: string) =>
  `(SELECT l.*, i.name AS itemName, i.category, ${LOAN_UNITS} AS units
    FROM facility_loans l JOIN facility_items i ON i.id = l.item_id
    WHERE l.status IN (${statuses}))`;

const COLUMNS = `r.item_id AS itemId, r.itemName, r.category, r.quantity,
  r.units, r.borrow_on AS borrowOn,
  r.return_on AS returnOn, r.purpose, r.status, r.review_note AS reviewNote`;

/** Peminjaman yang belum selesai. */
export async function listActiveLoans(user: CurrentUser, input: ListInput) {
  // Tanggal dari server sendiri, bukan masukan pengguna.
  const isLate = `r.status = 'borrowed' AND r.return_on < '${localDate(new Date(), user.timezone)}'`;
  return listRequests<
    "pending" | "approved" | "borrowed" | "late",
    Omit<LoanRow, "picture">
  >(user, input, {
    table: loansIn("'pending', 'approved', 'borrowed'"),
    filters: {
      pending: "r.status = 'pending'",
      approved: "r.status = 'approved'",
      borrowed: `r.status = 'borrowed' AND NOT (${isLate})`,
      late: isLate,
    },
    columns: `${COLUMNS}, (${isLate}) AS isLate`,
    order: `r.status = 'pending' DESC, (${isLate}) DESC, r.borrow_on, r.id`,
    searchColumns: ["r.itemName", "r.units"],
  });
}

export async function listPastLoans(user: CurrentUser, input: ListInput) {
  const result = await listRequests<
    "returned" | "rejected" | "cancelled",
    Omit<LoanRow, "picture"> & { returned_at: Date | null }
  >(user, input, {
    table: loansIn("'returned', 'rejected', 'cancelled'"),
    filters: {
      returned: "r.status = 'returned'",
      rejected: "r.status = 'rejected'",
      cancelled: "r.status = 'cancelled'",
    },
    columns: `${COLUMNS}, 0 AS isLate, r.returned_at`,
    order: "r.id DESC",
    searchColumns: ["r.itemName", "r.units"],
  });
  return {
    ...result,
    rows: result.rows.map(({ returned_at, ...row }) => ({
      ...row,
      returnedOn: returned_at && localDate(returned_at, user.timezone),
    })),
  };
}

const csvCell = (value: string | number) => {
  // Tanda petik di depan mencegah Excel menjalankannya sebagai rumus.
  const safe = String(value).replace(/^[=+\-@\t\r]/, "'$&");
  return `"${safe.replaceAll('"', '""')}"`;
};

/** Semua peminjaman untuk Excel, dari yang terbaru. */
export async function loansCsv(user: CurrentUser) {
  const rows = await query<{
    name: string;
    division: string;
    itemName: string;
    category: FacilityCategory;
    quantity: number;
    units: string | null;
    borrowOn: string;
    returnOn: string;
    purpose: string;
    status: LoanStatus;
    returned_at: Date | null;
    note: string | null;
  }>(
    `SELECT e.name, e.division, i.name AS itemName, i.category, l.quantity,
            ${LOAN_UNITS} AS units, l.borrow_on AS borrowOn, l.return_on AS returnOn, l.purpose,
            l.status, l.returned_at, l.review_note AS note
     FROM facility_loans l
     JOIN facility_items i ON i.id = l.item_id
     JOIN employees e ON e.id = l.employee_id
     WHERE e.company_id = ? ORDER BY l.id DESC`,
    [user.companyId],
  );
  const today = localDate(new Date(), user.timezone);
  const lines = rows.map((row) => [
    row.name,
    row.division,
    row.itemName,
    CATEGORIES[row.category],
    row.quantity,
    row.units ?? "",
    row.borrowOn,
    row.returnOn,
    row.returned_at ? toLocal(row.returned_at, user.timezone).replace("T", " ") : "",
    LOAN[row.status === "borrowed" && row.returnOn < today ? "late" : row.status]
      .label,
    row.purpose,
    row.note ?? "",
  ]);
  const head = [
    "Karyawan",
    "Divisi",
    "Barang",
    "Kategori",
    "Jumlah",
    "Unit",
    "Tanggal pinjam",
    "Rencana kembali",
    "Dikembalikan",
    "Status",
    "Keperluan",
    "Catatan HR",
  ];
  // Titik koma dan BOM, supaya Excel berbahasa Indonesia membukanya rapi.
  return `\uFEFF${[head, ...lines].map((line) => line.map(csvCell).join(";")).join("\r\n")}`;
}

type Loan = {
  id: number;
  employeeId: number;
  itemId: number;
  itemName: string;
  quantity: number;
  borrowOn: string;
  returnOn: string;
  status: LoanStatus;
};

const wrongStep = () =>
  new ApiError(409, "reviewed", "Peminjaman ini sudah berubah. Muat ulang, ya.");

/** Mengunci barang lalu peminjamannya, supaya stoknya tidak dihitung dobel. */
async function changeLoan(
  user: CurrentUser,
  id: number,
  from: LoanStatus[],
  action: (
    loan: Loan,
    item: Awaited<ReturnType<typeof lockItem>>,
    db: PoolConnection,
  ) => Promise<void>,
) {
  // Dibaca di luar transaksi. Kalau di dalam, MariaDB memakai data dari sebelum
  // barangnya terkunci, dan unit terakhir bisa disetujui dua kali.
  const [found] = await query<{ itemId: number }>(
    `SELECT l.item_id AS itemId FROM facility_loans l
     JOIN employees e ON e.id = l.employee_id
     WHERE l.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  if (!found) {
    throw new ApiError(404, "not_found", "Peminjaman tidak ditemukan.");
  }
  return transaction(async (db) => {
    const item = await lockItem(user, found.itemId, db);
    const [loan] = await query<Omit<Loan, "itemName">>(
      `SELECT id, employee_id AS employeeId, item_id AS itemId, quantity,
              borrow_on AS borrowOn, return_on AS returnOn, status
       FROM facility_loans WHERE id = ? FOR UPDATE`,
      [id],
      db,
    );
    if (!from.includes(loan.status)) throw wrongStep();
    await action({ ...loan, itemName: item.name }, item, db);
    return { ...loan, itemName: item.name };
  });
}

const unitsOf = ({ quantity, itemName }: Loan) => `${quantity} unit ${itemName}`;

/** Yang sudah disetujui masih bisa ditolak selama barangnya belum diserahkan. */
export async function reviewLoan(
  user: CurrentUser,
  id: number,
  value: unknown,
  noteInput: unknown,
) {
  const { decision, note } = readDecision(value, noteInput);
  const today = localDate(new Date(), user.timezone);
  const loan = await changeLoan(
    user,
    id,
    decision === "approved" ? ["pending"] : ["pending", "approved"],
    async (current, item, db) => {
      if (decision === "approved") {
        if (current.returnOn < today) {
          throw invalid("Tanggal pinjamnya sudah lewat, jadi tidak bisa disetujui");
        }
        await checkStock(user, item, current, db);
      }
      await execute(
        `UPDATE facility_loans
         SET status = ?, reviewed_by = ?, reviewed_at = ?, review_note = ?
         WHERE id = ?`,
        [decision, user.userId, new Date(), note, id],
        db,
      );
    },
  );
  await notify(
    { employeeId: loan.employeeId },
    {
      type: "facility",
      targetId: id,
      title: `Pinjaman ${loan.itemName} ${decided(decision)}`,
      body: withNote(
        decision === "approved"
          ? `${unitsOf(loan)} bisa diambil mulai ${shortDate(loan.borrowOn)}`
          : unitsOf(loan),
        note,
      ),
    },
  );
}

/** Unit yang ada di kantor dan tidak rusak, dari barang-barang ini. */
export async function listFreeUnits(user: CurrentUser, itemIds: number[]) {
  if (itemIds.length === 0) return [];
  return query<FacilityUnit & { itemId: number }>(
    `SELECT ${UNIT}, item_id AS itemId FROM facility_units
     WHERE company_id = ? AND is_active AND unit_condition <> 'broken'
       AND item_id IN (${itemIds.map(() => "?").join(", ")})
       AND id NOT IN (${BORROWED_UNITS})
     ORDER BY unit_number`,
    [user.companyId, ...itemIds],
  );
}

const BORROWED_UNITS = `SELECT x.unit_id FROM facility_loan_units x
  JOIN facility_loans l ON l.id = x.loan_id WHERE l.status = 'borrowed'`;

/** Memeriksa unit yang dipilih HR untuk diserahkan. */
async function checkUnits(
  item: Awaited<ReturnType<typeof lockItem>>,
  quantity: number,
  input: unknown,
  db: PoolConnection,
) {
  if (item.units.length === 0) {
    throw invalid(`Isi dulu data unit ${item.name} di bagian Barang`);
  }
  const chosen = new Set(Array.isArray(input) ? input : []);
  if (chosen.size !== quantity) throw invalid(`Pilih ${quantity} unit`);
  const units = item.units.filter(({ id }) => chosen.has(id));
  if (units.length !== quantity) {
    throw invalid("Data unitnya sudah berubah. Muat ulang, ya.");
  }
  const broken = units.find(({ condition }) => condition === "broken");
  if (broken) throw invalid(`${broken.number} sedang rusak`);
  const borrowed = await query<{ unit_id: number }>(BORROWED_UNITS, [], db);
  const taken = units.find(({ id }) =>
    borrowed.some(({ unit_id }) => unit_id === id),
  );
  if (taken) throw invalid(`${taken.number} belum dikembalikan`);
  return units;
}

/**
 * Menyerahkan unit yang dipilih. Boleh lebih awal, tanggal pinjamnya ikut maju.
 */
export async function handOverLoan(
  user: CurrentUser,
  id: number,
  unitIds: unknown,
) {
  const today = localDate(new Date(), user.timezone);
  const loan = await changeLoan(user, id, ["approved"], async (current, item, db) => {
    if (current.returnOn < today) {
      throw invalid("Tanggal pinjamnya sudah lewat. Batalkan saja, ya");
    }
    const free = item.usable - (await unitsOut(item.id, db));
    if (current.quantity > free) {
      throw invalid(`Sisa ${free} unit, yang lain belum dikembalikan`);
    }
    const units = await checkUnits(item, current.quantity, unitIds, db);
    for (const unit of units) {
      await execute(
        "INSERT INTO facility_loan_units (loan_id, unit_id) VALUES (?, ?)",
        [id, unit.id],
        db,
      );
    }
    await execute(
      `UPDATE facility_loans
       SET status = 'borrowed', borrow_on = LEAST(borrow_on, ?), handed_at = ?
       WHERE id = ?`,
      [today, new Date(), id],
      db,
    );
  });
  await notify(
    { employeeId: loan.employeeId },
    {
      type: "facility",
      targetId: id,
      title: `${loan.itemName} sudah kamu terima`,
      body: `${unitsOf(loan)}, kembalikan paling lambat ${longDate(loan.returnOn)}`,
    },
  );
}

export async function returnLoan(user: CurrentUser, id: number) {
  const loan = await changeLoan(user, id, ["borrowed"], async (_, __, db) => {
    await execute(
      "UPDATE facility_loans SET status = 'returned', returned_at = ? WHERE id = ?",
      [new Date(), id],
      db,
    );
  });
  await notify(
    { employeeId: loan.employeeId },
    {
      type: "facility",
      targetId: id,
      title: `${loan.itemName} sudah kembali`,
      body: `HR sudah menerima ${unitsOf(loan)}. Terima kasih.`,
    },
  );
}
