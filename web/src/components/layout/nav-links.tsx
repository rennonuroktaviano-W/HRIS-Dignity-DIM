"use client";

import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/icon";
import Link from "@/components/ui/link";

export type NavItem = {
  href: string;
  label: string;
  /** Dipakai di layar sempit. */
  short: string;
  icon: IconName;
  waiting?: number;
};

export function NavLinks({
  items,
  isOnDeep = false,
}: {
  items: NavItem[];
  /** Dipakai di bingkai gelap panel pemilik. */
  isOnDeep?: boolean;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu utama" className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
      {items.map(({ href, label, short, icon, waiting = 0 }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`relative flex h-14 min-w-17 flex-1 flex-col items-center justify-center gap-0.5 rounded-[18px] px-1 text-xs transition lg:h-12 lg:min-w-0 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:px-3.5 lg:text-[15px] ${
              isActive
                ? isOnDeep
                  ? "animate-pill bg-highlight font-bold text-content"
                  : "animate-pill bg-deep font-bold text-white"
                : isOnDeep
                  ? "font-semibold text-on-deep hover:bg-deep-light"
                  : "font-semibold text-muted hover:bg-tint"
            }`}
          >
            <span className={isActive && !isOnDeep ? "text-highlight" : ""}>
              <Icon name={icon} />
            </span>
            <span className="lg:hidden">{short}</span>
            <span className="hidden lg:inline">{label}</span>
            {waiting > 0 && (
              <span
                className="absolute top-1 right-2 min-w-5 rounded-full bg-highlight px-1.5 text-center text-xs leading-5 font-bold text-content lg:static lg:ml-auto lg:min-w-6 lg:leading-6"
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
