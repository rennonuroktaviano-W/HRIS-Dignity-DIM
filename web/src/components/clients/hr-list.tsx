import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { Tag } from "@/components/ui/tag";
import { dateTime } from "@/utils/format";
import { ResetHrButton } from "./reset-hr-button";
import { list } from "@/components/ui/styles";
import { PersonAvatar } from "@/components/ui/person-avatar";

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
    <ul className={`${list.frame} ${list.body} bg-surface`}>
      {accounts.map(({ id, name, isActive, lastLoginAt, company, code }) => (
        <li
          key={id}
          className="flex flex-wrap items-center justify-between gap-4 px-5 py-3"
        >
          <PersonAvatar name={name} />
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
