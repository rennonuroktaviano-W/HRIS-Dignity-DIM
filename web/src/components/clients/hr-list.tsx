import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { Tag } from "@/components/ui/tag";
import { dateTime } from "@/utils/format";
import { ResetHrButton } from "./reset-hr-button";

type Account = {
  id: number;
  name: string;
  isActive: boolean;
  lastLoginAt: string | null;
  /** Nama dan kode perusahaan, kalau daftarnya campuran. */
  company?: string;
  code?: string;
};

export function HrList({ accounts }: { accounts: Account[] }) {
  return (
    <ul className="grid gap-3">
      {accounts.map(({ id, name, isActive, lastLoginAt, company, code }) => (
        <li
          key={id}
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-canvas px-4 py-3"
        >
          <p className="min-w-0 flex-1 basis-44">
            <b className="block wrap-break-word">{name}</b>
            {company && (
              <span className="block text-[15px] wrap-break-word">
                {company} ({code})
              </span>
            )}
            <span className="text-[13px] text-muted">
              {lastLoginAt
                ? `Terakhir masuk ${dateTime(lastLoginAt)}`
                : "Belum pernah masuk"}
            </span>
          </p>
          {isActive ? (
            <FreshOnReturn>
              <ResetHrButton id={id} name={name} />
            </FreshOnReturn>
          ) : (
            <Tag tone="neutral">Nonaktif</Tag>
          )}
        </li>
      ))}
    </ul>
  );
}
