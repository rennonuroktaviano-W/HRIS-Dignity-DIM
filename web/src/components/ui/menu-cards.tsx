import Link from "next/link";
import { Icon, type IconName } from "./icon";

export type MenuCard = {
  href: string;
  icon: IconName;
  title: string;
  text: string;
  waiting?: number;
};

/** Kartu besar untuk memilih halaman. */
export function MenuCards({
  label,
  items,
}: {
  label: string;
  items: MenuCard[];
}) {
  return (
    <nav aria-label={label} className="grid gap-3 md:grid-cols-3">
      {items.map(({ href, icon, title, text, waiting = 0 }) => (
        <Link
          key={href}
          href={href}
          className="flex items-center gap-3.5 glass rounded-[22px] p-4 transition hover:bg-field active:scale-[0.98]"
        >
          <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-navy text-silver">
            <Icon name={icon} size={26} />
          </span>
          <span className="min-w-0 flex-1">
            <b className="block text-[17px] leading-6">{title}</b>
            <span className="block text-sm text-muted">{text}</span>
          </span>
          {waiting > 0 && (
            <span className="rounded-full bg-accent px-2.5 text-ink text-sm leading-6 font-bold">
              {waiting}
              <span className="sr-only"> menunggu keputusan</span>
            </span>
          )}
          <span className="-rotate-90 text-muted">
            <Icon name="chevron" size={20} />
          </span>
        </Link>
      ))}
    </nav>
  );
}
