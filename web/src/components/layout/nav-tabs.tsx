import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { isOnPage, type NavChild } from "./nav-roots";

/** Isi kelompok menu di layar sempit. Di layar lebar, isinya jadi akar. */
export function NavTabs({
  label,
  items,
  pathname,
}: {
  label: string;
  items: NavChild[];
  pathname: string;
}) {
  return (
    <nav aria-label={label} className="flex gap-1.5 lg:hidden">
      {items.map(({ href, label, icon, waiting = 0 }) => {
        const isActive = isOnPage(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`inline-flex h-11 min-w-0 flex-auto items-center justify-center gap-2 rounded-full px-3 text-sm transition ${
              isActive
                ? "animate-pill bg-highlight font-bold"
                : "bg-tint font-semibold text-muted hover:bg-line"
            }`}
          >
            <Icon name={icon} size={18} />
            <span className="truncate">{label}</span>
            {waiting > 0 && (
              <span className="min-w-5 rounded-full bg-deep px-1.5 text-center text-xs leading-5 font-bold text-white">
                {waiting}
                <span className="sr-only"> menunggu keputusan</span>
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
