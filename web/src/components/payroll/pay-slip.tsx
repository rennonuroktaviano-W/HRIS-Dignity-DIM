import type { CSSProperties, ReactNode } from "react";
import {
  amountText,
  payPeriod,
  payTotals,
  type PayComponent,
  type Payroll,
} from "@/utils/payroll";

const teeth = (first: number, second: number): CSSProperties => {
  const side = (angle: number) =>
    `linear-gradient(${angle}deg, #fff 5.7px, transparent 0) 0 0 / 16px 8px repeat-x`;
  return { background: `${side(first)}, ${side(second)}` };
};

/** Tepi kertas yang disobek dari mesin struk. */
const TOP = teeth(45, 315);
const BOTTOM = teeth(135, 225);

/** Slip gaji berbentuk struk. */
export function PaySlip({
  company,
  name,
  number,
  period,
  payroll,
}: {
  company: string;
  name: string;
  number: string;
  period: string;
  payroll: Payroll;
}) {
  const { added, deducted, takeHome } = payTotals(payroll);
  return (
    <div className="font-mono text-[13px] leading-[21px] text-content">
      <div aria-hidden="true" className="h-2" style={TOP} />
      <div className="bg-surface px-4.5 py-3">
        <p className="text-center wrap-break-word">
          <b className="block font-semibold">{company}</b>
          SLIP GAJI
          <span className="block">{payPeriod(period)}</span>
        </p>
        <dl>
          <Part>
            <Line label="Nama" value={name} />
            <Line label="NIK" value={number} />
            <Line
              label="Rekening"
              value={`${payroll.bank} ${payroll.account}`.trim() || "-"}
            />
          </Part>
          <Part>
            <Line label="Gaji saat ini" value={amountText(payroll.salary)} />
          </Part>
          <Components
            title="PENAMBAH"
            items={payroll.additions}
            total={added}
          />
          <Components
            title="PENGURANG"
            items={payroll.deductions}
            total={deducted}
          />
          <Part>
            <div className="flex flex-wrap justify-between gap-x-3 text-base leading-7 font-semibold">
              <dt>TOTAL THP</dt>
              <dd className={takeHome < 0 ? "text-danger" : ""}>
                Rp {amountText(takeHome)}
              </dd>
            </div>
          </Part>
        </dl>
      </div>
      <div aria-hidden="true" className="h-2" style={BOTTOM} />
    </div>
  );
}

function Part({ children }: { children: ReactNode }) {
  return (
    <div className="mt-2 border-t-[1.5px] border-dashed border-muted/60 pt-2">
      {children}
    </div>
  );
}

function Components({
  title,
  items,
  total,
}: {
  title: string;
  items: PayComponent[];
  total: number;
}) {
  return (
    <Part>
      <dt className="font-semibold">{title}</dt>
      {items.map((item, index) => (
        <Line
          key={index}
          label={item.name || "Tanpa nama"}
          value={amountText(item.amount)}
        />
      ))}
      <Line label={`Total ${title.toLowerCase()}`} value={amountText(total)} />
    </Part>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="min-w-0 wrap-break-word">{label}</dt>
      <dd className="min-w-0 text-right wrap-break-word tabular-nums">
        {value}
      </dd>
    </div>
  );
}
