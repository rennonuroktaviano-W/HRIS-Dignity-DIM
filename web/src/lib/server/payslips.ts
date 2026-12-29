import "server-only";
import {
  payRange,
  payTotals,
  type PayComponent,
  type Payroll,
} from "@/utils/payroll";
import type { CurrentUser } from "./auth";
import { findCompanyProfile } from "./company";
import { query } from "./db";
import { fileLink } from "./signed-link";
import { toLocal } from "./time";

/** Slip gaji lengkap dengan pemiliknya, siap dicetak. */
export type Payslip = Payroll & {
  id: number;
  period: string;
  name: string;
  number: string;
};

type Row = Omit<Payslip, "additions" | "deductions"> & {
  published_at: Date | null;
};

const SELECT = `SELECT p.id, p.period, p.bank_name AS bank,
    p.account_number AS account, p.base_salary AS salary, p.published_at,
    e.name, e.employee_number AS number
  FROM payrolls p JOIN employees e ON e.id = p.employee_id`;

/** Komponen beberapa slip sekaligus, diambil lewat `id` slipnya. */
export async function findPayComponents(ids: number[]) {
  const rows =
    ids.length === 0
      ? []
      : await query<PayComponent & { payrollId: number; kind: string }>(
          `SELECT payroll_id AS payrollId, kind, name, amount
           FROM payroll_items
           WHERE payroll_id IN (${ids.map(() => "?").join(", ")})
           ORDER BY id`,
          ids,
        );
  return (id: number) => {
    const pick = (kind: string) =>
      rows
        .filter((row) => row.payrollId === id && row.kind === kind)
        .map(({ name, amount }) => ({ name, amount }));
    return { additions: pick("addition"), deductions: pick("deduction") };
  };
}

/** Slip gaji milik sendiri yang sudah terbit, dari periode terbaru. */
export async function listPayslips(user: CurrentUser) {
  const { name: company } = await findCompanyProfile(user.companyId);
  const rows = await query<Row>(
    `${SELECT} WHERE p.employee_id = ? AND p.published_at IS NOT NULL
     ORDER BY p.period DESC LIMIT 60`,
    [user.employeeId],
  );
  const components = await findPayComponents(rows.map(({ id }) => id));
  return {
    payslips: rows.map(({ published_at, ...row }) => {
      const payslip = { ...row, ...components(row.id) };
      return {
        ...payslip,
        company,
        ...payRange(row.period),
        ...payTotals(payslip),
        publishedAt: toLocal(published_at!, user.timezone),
        file: fileLink(user, "payslips", row.id),
      };
    }),
  };
}

async function findOne(where: string, values: number[]) {
  const [row] = await query<Row>(`${SELECT} WHERE ${where}`, values);
  if (!row) return null;
  return { ...row, ...(await findPayComponents([row.id]))(row.id) };
}

export const findOwnPayslip = (
  user: CurrentUser,
  id: number,
): Promise<Payslip | null> =>
  findOne("p.id = ? AND p.employee_id = ? AND p.published_at IS NOT NULL", [
    id,
    user.employeeId,
  ]);

/** Slip milik karyawan mana pun di perusahaan HR, termasuk yang belum terbit. */
export const findCompanyPayslip = (
  user: CurrentUser,
  id: number,
): Promise<Payslip | null> =>
  findOne("p.id = ? AND e.company_id = ?", [id, user.companyId]);
