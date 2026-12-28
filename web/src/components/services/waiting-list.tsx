import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { heading, list } from "@/components/ui/styles";
import type { WaitingItem } from "@/lib/server/admin/services";
import { dateTime } from "@/utils/format";
import { SERVICES } from "@/utils/services";

/** Kiriman karyawan yang belum dijawab, dari yang paling lama menunggu. */
export const WaitingList = ({ items }: { items: WaitingItem[] }) => (
  <section className="grid gap-4">
    <h2 className={heading}>Paling lama menunggu</h2>
    {items.length === 0 && (
      <p className={list.empty}>Semua kiriman karyawan sudah kamu jawab.</p>
    )}
    <ul className={`${list.frame} ${list.body} empty:hidden`}>
      {items.map((item) => {
        const service = SERVICES.find(({ key }) => key === item.service)!;
        return (
          <li key={`${item.service}-${item.id}`}>
            <Link
              href={item.href}
              className={`grid items-center gap-x-4 gap-y-1 sm:grid-cols-[1.2fr_1.6fr_auto] ${list.row}`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <PersonAvatar name={item.name} picture={item.picture} />
                <b className="min-w-0 font-bold wrap-break-word">{item.name}</b>
              </span>
              <span className="min-w-0 wrap-break-word">
                <span className="font-semibold">{item.title}</span>
                <span className="flex items-center gap-1.5 text-[13px] text-muted">
                  <Icon name={service.icon} size={15} />
                  {service.label}
                </span>
              </span>
              <span className="text-[13px] text-muted">
                {dateTime(item.sentAt)}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  </section>
);
