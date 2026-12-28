"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/icon";

export type NavItem = {
  href: string;
  label: string;
  /** Dipakai di layar sempit. */
  short: string;
  icon: IconName;
  waiting?: number;
};

export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu utama" className="relative -mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
      {items.map(({ href, label, short, icon, waiting = 0 }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`relative flex h-14 min-w-17 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-xs transition lg:h-12 lg:min-w-0 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:px-3.5 lg:text-[15px] ${
              isActive
                ? "bg-accent font-bold text-ink"
                : "font-medium text-muted hover:bg-white/10"
            }`}
          >
            <Icon name={icon} />
            <span className="lg:hidden">{short}</span>
            <span className="hidden lg:inline">{label}</span>
            {waiting > 0 && (
              <span
                className={`absolute top-1 right-2 rounded-full px-1.5 text-xs leading-5 font-bold lg:static lg:ml-auto lg:px-2 ${isActive ? "bg-ink text-content" : "bg-accent text-ink"}`}
              >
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
