import "server-only";
import type { PoolConnection } from "mysql2/promise";
import type {
  FacilityCategory,
  FacilityCondition,
  LoanStatus,
} from "@/types/facility";
import { CATEGORIES, CONDITIONS, LOAN, MAX_STOCK } from "@/utils/facility";
import { longDate, shortDate } from "@/utils/format";
import { ApiError, choice, invalid, number, text } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query, transaction } from "../db";
import { checkStock, lockItem } from "../facilities";
import { decided, notify, withNote } from "../notifications";
import { localDate, toLocal } from "../time";
import { type ListInput, listRequests } from "./requests";
import { readDecision } from "./review";

export type LoanRow = {
  id: number;
  name: string;
  picture: string | null;
  position: string;
  itemName: string;
  category: FacilityCategory;
  quantity: number;
  borrowOn: string;
  returnOn: string;
  purpose: string;
  status: LoanStatus;
  reviewNote: string | null;
  isLate: 0 | 1;
};

/** Tabel `r` untuk `listRequests`, sudah berisi nama barangnya. */
const loansIn = (statuses: string) =>
  `(SELECT l.*, i.name AS itemName, i.category
    FROM facility_loans l JOIN facility_items i ON i.id = l.item_id
    WHERE l.status IN (${statuses}))`;

const COLUMNS = `r.itemName, r.category, r.quantity, r.borrow_on AS borrowOn,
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
    searchColumns: ["r.itemName"],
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
    searchColumns: ["r.itemName"],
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
    borrowOn: string;
    returnOn: string;
    purpose: string;
    status: LoanStatus;
    returned_at: Date | null;
    note: string | null;
  }>(
    `SELECT e.name, e.division, i.name AS itemName, i.category, l.quantity,
            l.borrow_on AS borrowOn, l.return_on AS returnOn, l.purpose,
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

export async function saveItem(
  user: CurrentUser,
  id: number | null,
  form: FormData,
) {
  const name = text(form.get("name"), "Isi nama barangnya", 100);
  const category = choice(
    form.get("category"),
    Object.keys(CATEGORIES) as FacilityCategory[],
    "Pilih kategorinya",
  );
  const condition = choice(
    form.get("condition"),
    Object.keys(CONDITIONS) as FacilityCondition[],
    "Pilih kondisinya",
  );
  const stock = number(
    form.get("stock"),
    `Stok antara 1 dan ${MAX_STOCK}`,
    1,
    MAX_STOCK,
  );
  if (!Number.isInteger(stock)) throw invalid("Stok tanpa koma");
  await transaction(async (db) => {
    if (id !== null) {
      await lockItem(user, id, db);
      const out = await unitsOut(id, db);
      if (stock < out) throw invalid(`${out} unit masih dipinjam`);
    }
    const [same] = await query(
      `SELECT id FROM facility_items
       WHERE company_id = ? AND is_active AND name = ? AND id <> ?`,
      [user.companyId, name, id ?? 0],
      db,
    );
    if (same) throw invalid("Barang dengan nama itu sudah ada");
    if (id === null) {
      await execute(
        `INSERT INTO facility_items
           (company_id, name, category, stock, item_condition)
         VALUES (?, ?, ?, ?, ?)`,
        [user.companyId, name, category, stock, condition],
        db,
      );
    } else {
      await execute(
        `UPDATE facility_items
         SET name = ?, category = ?, stock = ?, item_condition = ? WHERE id = ?`,
        [name, category, stock, condition, id],
        db,
      );
    }
  });
}

/** Unit yang sedang berada di tangan karyawan. */
async function unitsOut(itemId: number, db: PoolConnection) {
  const loans = await query<{ quantity: number }>(
    "SELECT quantity FROM facility_loans WHERE item_id = ? AND status = 'borrowed'",
    [itemId],
    db,
  );
  return loans.reduce((sum, { quantity }) => sum + quantity, 0);
}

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
  });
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

/** Boleh diserahkan lebih awal. Tanggal pinjamnya ikut maju. */
export async function handOverLoan(user: CurrentUser, id: number) {
  const today = localDate(new Date(), user.timezone);
  const loan = await changeLoan(user, id, ["approved"], async (current, item, db) => {
    if (current.returnOn < today) {
      throw invalid("Tanggal pinjamnya sudah lewat. Batalkan saja, ya");
    }
    const free = item.stock - (await unitsOut(item.id, db));
    if (current.quantity > free) {
      throw invalid(`Sisa ${free} unit, yang lain belum dikembalikan`);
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
