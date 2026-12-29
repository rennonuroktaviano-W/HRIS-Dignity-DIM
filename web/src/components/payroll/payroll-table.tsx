import Link from "@/components/ui/link";
import { Tag } from "@/components/ui/tag";
import type { listPayrolls } from "@/lib/server/admin/payroll";
import { amountText, payTotals } from "@/utils/payroll";

type Result = Awaited<ReturnType<typeof listPayrolls>>;

const COLUMNS = [
  "NIK",
  "Nama karyawan",
  "Rekening",
  "Gaji saat ini",
  "Penambah",
  "Pengurang",
  "THP",
  "Slip",
];
const cell = "px-3 py-3 first:pl-5 last:pr-5";
const money = `${cell} text-right whitespace-nowrap tabular-nums`;

export function PayrollTable({
  result,
  period,
}: {
  result: Result;
  period: string;
}) {
  const { rows, filled, salary, added, deducted } = result;
  return (
    <div
      className="thin-scroll overflow-x-auto rounded-[24px] border border-line"
      tabIndex={0}
      role="region"
      aria-label="Tabel payroll"
    >
      <table className="w-full min-w-[900px] text-[15px]">
        <thead>
          <tr className="text-[13px] text-muted">
            {COLUMNS.map((label, index) => (
              <th
                key={label}
                scope="col"
                className={`${cell} font-normal ${index > 2 && index < 7 ? "text-right" : "text-left"}`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ employeeId, name, number, payroll }) => {
            const totals = payroll && payTotals(payroll);
            return (
              <tr
                key={employeeId}
                className="relative border-t border-line transition hover:bg-canvas"
              >
                <td className={`${cell} tabular-nums`}>{number}</td>
                <th scope="row" className={`${cell} text-left`}>
                  {/* Seluruh baris bisa ditekan. */}
                  <Link
                    href={`/layanan/payroll/${employeeId}?bulan=${period}`}
                    className="after:absolute after:inset-0"
                  >
                    {name}
                  </Link>
                </th>
                <td className={cell}>
                  {payroll ? `${payroll.bank} ${payroll.account}` : "-"}
                </td>
                <td className={money}>
                  {payroll ? amountText(payroll.salary) : "-"}
                </td>
                <td className={`${money} text-success`}>
                  {totals ? `+${amountText(totals.added)}` : "-"}
                </td>
                <td className={`${money} text-danger`}>
                  {totals ? `-${amountText(totals.deducted)}` : "-"}
                </td>
                <td className={`${money} font-bold`}>
                  {totals ? amountText(totals.takeHome) : "-"}
                </td>
                <td className={cell}>
                  {!payroll ? (
                    <Tag tone="neutral">Belum diatur</Tag>
                  ) : payroll.isPublished ? (
                    <Tag tone="success">Terbit</Tag>
                  ) : (
                    <Tag tone="warning">Belum terbit</Tag>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
        {filled > 0 && (
          <tfoot>
            <tr className="border-t border-line bg-highlight-soft font-bold">
              <th scope="row" colSpan={3} className={`${cell} text-left`}>
                Total {filled} karyawan
              </th>
              <td className={money}>{amountText(salary)}</td>
              <td className={money}>+{amountText(added)}</td>
              <td className={money}>-{amountText(deducted)}</td>
              <td className={money}>{amountText(salary + added - deducted)}</td>
              <td className={cell} />
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
