import "server-only";
import {
  MAX_AMOUNT,
  MAX_COMPONENTS,
  payPeriod,
  payTotals,
  type PayComponent,
  type Payroll,
} from "@/utils/payroll";
import { ApiError, invalid, number, text } from "../api";
import type { CurrentUser } from "../auth";
import { execute, query, transaction } from "../db";
import { paginate, searchPattern } from "../list";
import { notify } from "../notifications";
import { findPayComponents } from "../payslips";
import { addPeriods, readPeriod } from "../periods";
import { PICTURE } from "../pictures";

/** Karyawan aktif, atau yang punya gaji di periode itu. */
const from = (join = "") => `FROM employees e
  LEFT JOIN payrolls p ON p.employee_id = e.id AND p.period = ? ${join}
  WHERE e.company_id = ? AND (e.is_active OR p.id IS NOT NULL)`;

/** Karyawan aktif dengan gajinya di satu periode. */
export async function listPayrolls(
  user: CurrentUser,
  input: { period: string; search: string; page: number },
) {
  const { period } = input;
  const before = addPeriods(period, -1);
  const pattern = searchPattern(input.search);
  const search = "AND (e.name LIKE ? OR e.employee_number LIKE ?)";
  const values = [period, user.companyId, pattern, pattern];
  const [[counts], [totals]] = await Promise.all([
    query<{
      employees: number;
      published: number;
      drafts: number;
      copyable: number;
    }>(
      `SELECT COUNT(*) AS employees, COUNT(p.published_at) AS published,
              COUNT(p.id) - COUNT(p.published_at) AS drafts,
              COUNT(IF(p.id IS NULL, o.id, NULL)) AS copyable
       ${from("LEFT JOIN payrolls o ON o.employee_id = e.id AND o.period = ?")}`,
      [period, before, user.companyId],
    ),
    query<{
      total: number;
      filled: number;
      salary: number | null;
      added: number | null;
      deducted: number | null;
    }>(
      `SELECT COUNT(*) AS total, COUNT(t.id) AS filled,
              SUM(t.base_salary) AS salary, SUM(t.added) AS added,
              SUM(t.deducted) AS deducted
       FROM (
         SELECT p.id, p.base_salary,
                (SELECT SUM(amount) FROM payroll_items i
                 WHERE i.payroll_id = p.id AND kind = 'addition') AS added,
                (SELECT SUM(amount) FROM payroll_items i
                 WHERE i.payroll_id = p.id AND kind = 'deduction') AS deducted
         ${from()} ${search}
       ) t`,
      values,
    ),
  ]);
  const { page, pages, limit } = paginate(totals.total, input.page);
  const rows = await query<{
    employeeId: number;
    name: string;
    picture: string | null;
    number: string;
    id: number | null;
    bank: string;
    account: string;
    salary: number;
    published_at: Date | null;
  }>(
    `SELECT e.id AS employeeId, e.name, ${PICTURE},
            e.employee_number AS number, p.id, p.bank_name AS bank,
            p.account_number AS account, p.base_salary AS salary,
            p.published_at
     ${from()} ${search} ORDER BY e.name, e.id ${limit}`,
    values,
  );
  const components = await findPayComponents(
    rows.flatMap(({ id }) => id ?? []),
  );
  return {
    ...counts,
    page,
    pages,
    filled: totals.filled,
    salary: totals.salary ?? 0,
    added: totals.added ?? 0,
    deducted: totals.deducted ?? 0,
    rows: rows.map(
      ({ id, bank, account, salary, published_at, ...employee }) => ({
        ...employee,
        payroll: id && {
          id,
          bank,
          account,
          salary,
          ...components(id),
          isPublished: published_at !== null,
        },
      }),
    ),
  };
}

export type PayrollRow = Awaited<
  ReturnType<typeof listPayrolls>
>["rows"][number];

/**
 * Gaji seorang karyawan untuk diisi HR. Kalau periodenya masih kosong, isinya
 * mengikuti periode terakhir dan `id` kosong.
 */
export async function findPayroll(
  user: CurrentUser,
  employeeId: number,
  period: string,
) {
  const [row] = await query<{
    id: number;
    period: string;
    bank: string;
    account: string;
    salary: number;
    published_at: Date | null;
  }>(
    `SELECT p.id, p.period, p.bank_name AS bank, p.account_number AS account,
            p.base_salary AS salary, p.published_at
     FROM payrolls p JOIN employees e ON e.id = p.employee_id
     WHERE p.employee_id = ? AND e.company_id = ? AND p.period <= ?
     ORDER BY p.period DESC LIMIT 1`,
    [employeeId, user.companyId, period],
  );
  if (!row) return null;
  const { id, published_at, period: source, ...payroll } = row;
  const isSame = source === period;
  return {
    id: isSame ? id : null,
    /** Periode asal isinya. */
    source,
    isPublished: isSame && published_at !== null,
    payroll: { ...payroll, ...(await findPayComponents([id]))(id) },
  };
}

function readComponents(value: unknown): PayComponent[] {
  if (!Array.isArray(value)) throw invalid("Komponen gaji tidak terbaca");
  if (value.length > MAX_COMPONENTS) {
    throw invalid(`Komponen paling banyak ${MAX_COMPONENTS}.`);
  }
  return value.map((item: Partial<PayComponent> | null) => ({
    name: text(item?.name, "Isi nama komponen", 60),
    amount: readAmount(item?.amount, "Nominal komponen", 1),
  }));
}

const readAmount = (value: unknown, label: string, min: number) =>
  Math.round(
    number(
      value,
      `${label} harus diisi, paling besar Rp1 miliar`,
      min,
      MAX_AMOUNT,
    ),
  );

/** Menyimpan gaji. Slip yang sudah terbit langsung ikut berubah. */
export async function savePayroll(
  user: CurrentUser,
  employeeId: number,
  input: { period: unknown; payroll: Payroll; publish: unknown },
) {
  const period = readPeriod(user, input.period);
  const source: Partial<Payroll> = input.payroll ?? {};
  const payroll: Payroll = {
    bank: text(source.bank, "Isi nama bank", 50),
    account: text(source.account, "Isi nomor rekening", 30),
    salary: readAmount(source.salary, "Gaji saat ini", 0),
    additions: readComponents(source.additions),
    deductions: readComponents(source.deductions),
  };
  if (payTotals(payroll).takeHome < 0) {
    throw invalid("Pengurangnya lebih besar dari gaji dan penambahnya");
  }
  const isPublishing = input.publish === true;
  const wasPublished = await transaction(async (db) => {
    const [employee] = await query(
      "SELECT id FROM employees WHERE id = ? AND company_id = ? FOR UPDATE",
      [employeeId, user.companyId],
      db,
    );
    if (!employee) {
      throw new ApiError(404, "not_found", "Karyawan tidak ditemukan.");
    }
    await execute(
      `INSERT INTO payrolls
         (employee_id, period, bank_name, account_number, base_salary)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE bank_name = VALUES(bank_name),
         account_number = VALUES(account_number),
         base_salary = VALUES(base_salary), updated_at = UTC_TIMESTAMP()`,
      [employeeId, period, payroll.bank, payroll.account, payroll.salary],
      db,
    );
    const [{ id, published_at }] = await query<{
      id: number;
      published_at: Date | null;
    }>(
      `SELECT id, published_at FROM payrolls
       WHERE employee_id = ? AND period = ?`,
      [employeeId, period],
      db,
    );
    await execute("DELETE FROM payroll_items WHERE payroll_id = ?", [id], db);
    const items = [
      ...payroll.additions.map((item) => ({ ...item, kind: "addition" })),
      ...payroll.deductions.map((item) => ({ ...item, kind: "deduction" })),
    ];
    if (items.length > 0) {
      await execute(
        `INSERT INTO payroll_items (payroll_id, kind, name, amount)
         VALUES ${items.map(() => "(?, ?, ?, ?)").join(", ")}`,
        items.flatMap(({ kind, name, amount }) => [id, kind, name, amount]),
        db,
      );
    }
    if (isPublishing && !published_at) {
      await execute(
        "UPDATE payrolls SET published_at = UTC_TIMESTAMP() WHERE id = ?",
        [id],
        db,
      );
    }
    return published_at !== null;
  });
  if (wasPublished || isPublishing) {
    await tell(employeeId, period, wasPublished);
  }
}

const tell = (employeeId: number, period: string, isChanged = false) =>
  notify(
    { employeeId },
    {
      type: "payslip",
      title: `Slip gaji ${payPeriod(period)}`,
      body: isChanged
        ? "HR memperbarui slip gajimu. Cek lagi, ya."
        : "Slip gajimu sudah bisa dibuka.",
    },
  );

/** Menerbitkan semua slip yang sudah disimpan, atau milik satu karyawan. */
export async function publishPayrolls(
  user: CurrentUser,
  input: unknown,
  employeeId?: number,
) {
  const period = readPeriod(user, input);
  const drafts = await transaction(async (db) => {
    const rows = await query<{ id: number; employeeId: number }>(
      `SELECT p.id, p.employee_id AS employeeId
       FROM payrolls p JOIN employees e ON e.id = p.employee_id
       WHERE e.company_id = ? AND p.period = ? AND p.published_at IS NULL
         ${employeeId === undefined ? "" : "AND e.id = ?"} FOR UPDATE`,
      [
        user.companyId,
        period,
        ...(employeeId === undefined ? [] : [employeeId]),
      ],
      db,
    );
    if (rows.length === 0) throw invalid("Tidak ada slip yang belum terbit");
    await execute(
      `UPDATE payrolls SET published_at = UTC_TIMESTAMP()
       WHERE id IN (${rows.map(() => "?").join(", ")})`,
      rows.map(({ id }) => id),
      db,
    );
    return rows;
  });
  for (const draft of drafts) await tell(draft.employeeId, period);
  return { published: drafts.length };
}

/** Menyalin gaji periode sebelumnya untuk karyawan yang belum diatur. */
export async function copyPayrolls(user: CurrentUser, input: unknown) {
  const period = readPeriod(user, input);
  return transaction(async (db) => {
    const sources = await query<{ id: number }>(
      `SELECT o.id FROM payrolls o
       JOIN employees e ON e.id = o.employee_id AND e.is_active
       LEFT JOIN payrolls p ON p.employee_id = e.id AND p.period = ?
       WHERE e.company_id = ? AND o.period = ? AND p.id IS NULL FOR UPDATE`,
      [period, user.companyId, addPeriods(period, -1)],
      db,
    );
    if (sources.length === 0) {
      throw invalid("Tidak ada gaji periode lalu yang bisa disalin");
    }
    const ids = sources.map(({ id }) => id);
    const marks = ids.map(() => "?").join(", ");
    await execute(
      `INSERT INTO payrolls
         (employee_id, period, bank_name, account_number, base_salary)
       SELECT employee_id, ?, bank_name, account_number, base_salary
       FROM payrolls WHERE id IN (${marks})`,
      [period, ...ids],
      db,
    );
    await execute(
      `INSERT INTO payroll_items (payroll_id, kind, name, amount)
       SELECT p.id, i.kind, i.name, i.amount
       FROM payroll_items i JOIN payrolls o ON o.id = i.payroll_id
       JOIN payrolls p ON p.employee_id = o.employee_id AND p.period = ?
       WHERE o.id IN (${marks}) ORDER BY i.id`,
      [period, ...ids],
      db,
    );
    return { copied: ids.length };
  });
}

export async function deletePayroll(user: CurrentUser, id: number) {
  const { affectedRows } = await execute(
    `DELETE p FROM payrolls p JOIN employees e ON e.id = p.employee_id
     WHERE p.id = ? AND e.company_id = ?`,
    [id, user.companyId],
  );
  if (affectedRows === 0) {
    throw new ApiError(404, "not_found", "Gaji ini tidak ditemukan.");
  }
}
