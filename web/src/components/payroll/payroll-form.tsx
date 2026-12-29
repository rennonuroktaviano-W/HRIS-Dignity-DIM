"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  deletePayrollAction,
  savePayrollAction,
} from "@/app/(admin)/layanan/actions";
import { ComboField } from "@/components/ui/combo-field";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { TextField } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { buttons, heading, panel } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import { useServerAction } from "@/hooks/use-server-action";
import {
  amountOf,
  amountText,
  MAX_AMOUNT,
  MAX_COMPONENTS,
  payTotals,
  type PayComponent,
  type Payroll,
} from "@/utils/payroll";
import { PaySlip } from "./pay-slip";

const BANKS = [
  "BCA",
  "BNI",
  "BRI",
  "BSI",
  "BTN",
  "CIMB Niaga",
  "Mandiri",
  "Permata",
];

/** Contoh yang umum. Nama lain tetap bisa diketik. */
const ADDITIONS = [
  "Tunjangan Transport",
  "Tunjangan Makan",
  "Tunjangan Jabatan",
  "Claim Medical",
  "Lembur",
  "Bonus",
  "THR",
];
const DEDUCTIONS = [
  "Denda Keterlambatan",
  "Potongan Pajak",
  "Potongan BPJS Kesehatan",
  "Potongan BPJS Ketenagakerjaan",
  "Potongan Pinjaman",
];

/** `key` menjaga isian tetap di barisnya saat baris lain dihapus. */
type Item = PayComponent & { key: number };

const keyed = (items: PayComponent[]): Item[] =>
  items.map((item, key) => ({ ...item, key }));

const plain = (items: Item[]): PayComponent[] =>
  items.map(({ name, amount }) => ({ name, amount }));

export function PayrollForm({
  employee,
  company,
  period,
  initial,
  payrollId,
  isPublished,
}: {
  employee: { id: number; name: string; number: string };
  company: string;
  period: string;
  initial: Payroll;
  /** Kosong kalau periode ini belum disimpan. */
  payrollId: number | null;
  isPublished: boolean;
}) {
  const router = useRouter();
  const [bank, setBank] = useState(initial.bank);
  const [account, setAccount] = useState(initial.account);
  const [salary, setSalary] = useState(initial.salary);
  const [additions, setAdditions] = useState(() => keyed(initial.additions));
  const [deductions, setDeductions] = useState(() => keyed(initial.deductions));
  const [note, setNote] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const save = useServerAction(savePayrollAction, () => setNote("Tersimpan"));
  const remove = useServerAction(deletePayrollAction, () =>
    router.push(`/layanan/payroll?bulan=${period}`),
  );
  const payroll: Payroll = {
    bank,
    account,
    salary,
    additions: plain(additions),
    deductions: plain(deductions),
  };
  const isNegative = payTotals(payroll).takeHome < 0;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const { submitter } = event.nativeEvent as SubmitEvent;
        const publish =
          (submitter as HTMLButtonElement | null)?.value === "publish";
        setNote("");
        save.run(employee.id, { period, payroll, publish });
      }}
      onChange={() => setNote("")}
      className="grid items-start gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(340px,2fr)]"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
        <section className={`${panel} grid gap-4`}>
          <h2 className={heading}>Gaji dan rekening</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <MoneyField
              label="Gaji saat ini (Rp)"
              name="salary"
              value={salary}
              onValue={setSalary}
            />
            <ComboField
              label="Nama bank"
              name="bank"
              suggestions={BANKS}
              defaultValue={bank}
              onText={setBank}
              maxLength={50}
              required
            />
            <TextField
              label="No. rekening"
              name="account"
              inputMode="numeric"
              value={account}
              onChange={(event) => setAccount(event.target.value)}
              maxLength={30}
              autoComplete="off"
              required
            />
          </div>
        </section>
        <Components
          title="Penambah"
          sign="+"
          items={additions}
          suggestions={ADDITIONS}
          onChange={setAdditions}
        />
        <Components
          title="Pengurang"
          sign="-"
          items={deductions}
          suggestions={DEDUCTIONS}
          onChange={setDeductions}
        />
      </div>
      <aside className="grid gap-4 rounded-[28px] bg-tint p-5 xl:sticky xl:top-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={heading}>Hasil slip</h2>
          {isPublished ? (
            <Tag tone="success">Sudah terbit</Tag>
          ) : (
            <Tag tone="brand">Terhitung otomatis</Tag>
          )}
        </div>
        <PaySlip
          company={company}
          name={employee.name}
          number={employee.number}
          period={period}
          payroll={payroll}
        />
        {isNegative && (
          <p role="alert" className="text-sm font-semibold text-danger">
            Pengurangnya lebih besar dari gaji dan penambahnya.
          </p>
        )}
        <div className="flex flex-wrap gap-2 *:flex-1">
          <button
            type="submit"
            value="save"
            disabled={save.isPending || isNegative}
            className={isPublished ? buttons.primary : buttons.white}
          >
            {save.isPending
              ? "Menyimpan..."
              : isPublished
                ? "Simpan perubahan"
                : "Simpan dulu"}
          </button>
          {!isPublished && (
            <button
              type="submit"
              value="publish"
              disabled={save.isPending || isNegative}
              className={buttons.primary}
            >
              <Icon name="send" size={18} />
              Terbitkan slip
            </button>
          )}
        </div>
        <p
          role={save.error ? "alert" : "status"}
          className={`text-sm font-semibold empty:hidden ${save.error ? "text-danger" : "text-success"}`}
        >
          {save.error || note}
        </p>
        <p className="text-sm text-muted">
          {isPublished
            ? "Perubahan langsung terlihat di slip karyawan, dan ia mendapat kabar."
            : "Setelah terbit, karyawan mendapat kabar di aplikasinya. PDF dibuat otomatis."}
        </p>
        {payrollId !== null && (
          <div className="flex flex-wrap gap-2 border-t border-line pt-4">
            <a
              href={`/layanan/payroll/pdf/${payrollId}`}
              target="_blank"
              rel="noreferrer"
              className={buttons.white}
            >
              <Icon name="download" size={18} />
              PDF
            </a>
            <button
              type="button"
              onClick={() => setIsDeleting(true)}
              className={buttons.danger}
            >
              <Icon name="trash" size={18} />
              Hapus
            </button>
          </div>
        )}
      </aside>
      {isDeleting && payrollId !== null && (
        <ConfirmDialog
          title={`Hapus gaji ${employee.name}?`}
          text="Hanya gaji periode ini yang dihapus. Slipnya hilang dari aplikasi karyawan dan tidak bisa dikembalikan."
          confirmLabel="Hapus"
          isPending={remove.isPending}
          error={remove.error}
          onConfirm={() => remove.run(payrollId)}
          onClose={() => setIsDeleting(false)}
        />
      )}
    </form>
  );
}

function Components({
  title,
  sign,
  items,
  suggestions,
  onChange,
}: {
  title: string;
  sign: "+" | "-";
  items: Item[];
  suggestions: string[];
  onChange: (update: (items: Item[]) => Item[]) => void;
}) {
  const total = items.reduce((sum, { amount }) => sum + amount, 0);
  const edit = (key: number, change: Partial<PayComponent>) =>
    onChange((current) =>
      current.map((item) => (item.key === key ? { ...item, ...change } : item)),
    );
  return (
    <section className={`${panel} grid gap-3`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className={heading}>{title}</h2>
        <Tag tone={sign === "+" ? "success" : "danger"}>
          {`${sign}${amountText(total)}`}
        </Tag>
      </div>
      {items.map(({ key, name, amount }) => (
        <div
          key={key}
          role="group"
          aria-label={`${title} ${name || "baru"}`}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 max-sm:border-b max-sm:border-line max-sm:pb-3 sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_auto]"
        >
          <div className="max-sm:col-span-2">
            <ComboField
              label="Nama komponen"
              name="name"
              suggestions={suggestions}
              defaultValue={name}
              onText={(value) => edit(key, { name: value })}
              maxLength={60}
              required
            />
          </div>
          <MoneyField
            label="Nominal (Rp)"
            name="amount"
            value={amount}
            onValue={(value) => edit(key, { amount: value })}
          />
          <button
            type="button"
            aria-label={`Hapus ${name || "komponen ini"}`}
            onClick={() =>
              onChange((current) => current.filter((item) => item.key !== key))
            }
            className="grid size-15 place-items-center rounded-[20px] bg-danger-soft text-danger transition hover:brightness-95"
          >
            <Icon name="trash" size={20} />
          </button>
        </div>
      ))}
      {items.length < MAX_COMPONENTS && (
        <button
          type="button"
          onClick={() =>
            onChange((current) => [
              ...current,
              {
                key: Math.max(-1, ...current.map(({ key }) => key)) + 1,
                name: "",
                amount: 0,
              },
            ])
          }
          className="flex h-12 items-center justify-center gap-2 rounded-[20px] border-2 border-dashed border-line font-bold transition hover:bg-tint"
        >
          <Icon name="plus" size={18} />
          Tambah {title.toLowerCase()}
        </button>
      )}
    </section>
  );
}

/** Isian rupiah dengan titik ribuan. */
function MoneyField({
  label,
  name,
  value,
  onValue,
}: {
  label: string;
  name: string;
  value: number;
  onValue: (value: number) => void;
}) {
  return (
    <TextField
      label={label}
      name={name}
      inputMode="numeric"
      autoComplete="off"
      placeholder="0"
      value={value ? amountText(value) : ""}
      onChange={(event) =>
        onValue(Math.min(MAX_AMOUNT, amountOf(event.target.value)))
      }
      required
    />
  );
}
