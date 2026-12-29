import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { buttons } from "@/components/ui/styles";
import { Tag } from "@/components/ui/tag";
import type { PayrollRow } from "@/lib/server/admin/payroll";
import { PaySlip } from "./pay-slip";
import { PublishButton } from "./period-actions";

/** Struk setiap karyawan di satu periode. */
export function PayrollCards({
  rows,
  period,
  company,
}: {
  rows: PayrollRow[];
  period: string;
  company: string;
}) {
  return (
    <ul className="stagger grid grid-cols-[repeat(auto-fill,minmax(min(100%,284px),1fr))] gap-4">
      {rows.map(({ employeeId, name, picture, number, payroll }) => {
        const href = `/layanan/payroll/${employeeId}?bulan=${period}`;
        return (
          <li
            key={employeeId}
            className={`flex flex-col gap-3.5 rounded-[28px] p-4 ${
              payroll ? "bg-tint" : "border-2 border-dashed border-line"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <PersonAvatar name={name} picture={picture} />
              <b className="min-w-0 flex-1 wrap-break-word">{name}</b>
              {!payroll ? (
                <Tag tone="neutral">Belum diatur</Tag>
              ) : payroll.isPublished ? (
                <Tag tone="success">Sudah terbit</Tag>
              ) : (
                <Tag tone="warning">Belum terbit</Tag>
              )}
            </div>
            {payroll ? (
              <>
                <PaySlip
                  company={company}
                  name={name}
                  number={number}
                  period={period}
                  payroll={payroll}
                />
                <div className="mt-auto flex flex-wrap gap-2">
                  <Link
                    href={href}
                    aria-label={`Ubah gaji ${name}`}
                    className={buttons.white}
                  >
                    <Icon name="edit" size={18} />
                    Ubah
                  </Link>
                  {payroll.isPublished ? (
                    <a
                      href={`/layanan/payroll/pdf/${payroll.id}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Buka PDF slip ${name}`}
                      className={buttons.white}
                    >
                      <Icon name="download" size={18} />
                      PDF
                    </a>
                  ) : (
                    <PublishButton
                      period={period}
                      employeeId={employeeId}
                      label="Terbitkan"
                      title={`Terbitkan slip ${name}?`}
                    />
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="flex min-h-55 flex-1 flex-col items-center justify-center gap-3 text-center text-[15px] text-muted">
                  <span className="text-primary">
                    <Icon name="wallet" size={36} />
                  </span>
                  <p className="max-w-58">
                    Gaji dan nomor rekeningnya belum diisi, jadi slipnya belum
                    bisa terbit.
                  </p>
                </div>
                <Link
                  href={href}
                  aria-label={`Atur gaji ${name}`}
                  className={`${buttons.primary} self-start`}
                >
                  <Icon name="plus" size={18} />
                  Atur gaji
                </Link>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
