"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Icon, type IconName } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { NavRoots, type NavChild } from "./nav-roots";

export type NavItem = {
  href: string;
  label: string;
  /** Dipakai di layar sempit. */
  short: string;
  icon: IconName;
  waiting?: number;
  /** Isi menu ini, tumbuh ke bawah seperti akar di layar lebar. */
  roots?: NavChild[];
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
  // Menu terbuka sendiri di halamannya, kecuali HR menutup atau membukanya.
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const setOpen = (href: string, isOpen: boolean) =>
    setOpened((current) => ({ ...current, [href]: isOpen }));

  return (
    <nav
      aria-label="Menu utama"
      className="-mx-4 flex gap-1 overflow-x-auto px-4 [scrollbar-width:none] lg:-mx-2 lg:min-h-0 lg:flex-col lg:overflow-x-hidden lg:overflow-y-auto lg:px-2"
    >
      {items.map(({ href, label, short, icon, waiting = 0, roots }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        const isOpen = roots !== undefined && (opened[href] ?? isActive);
        return (
          <div key={href} className="flex-1 lg:flex-none">
            <div className="relative">
              <Link
                href={href}
                onClick={() => roots && setOpen(href, true)}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex h-14 min-w-17 flex-col items-center justify-center gap-0.5 rounded-[18px] px-1 text-xs transition lg:h-12 lg:min-w-0 lg:flex-row lg:justify-start lg:gap-3 lg:px-3.5 lg:text-[15px] ${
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
                    className={`absolute top-1 right-2 min-w-5 rounded-full bg-highlight px-1.5 text-center text-xs leading-5 font-bold text-content lg:static lg:ml-auto lg:min-w-6 lg:leading-6 ${
                      roots ? "lg:mr-7" : ""
                    } ${isOpen ? "lg:hidden" : ""}`}
                  >
                    {waiting}
                    <span className="sr-only"> menunggu keputusan</span>
                  </span>
                )}
              </Link>
              {roots && (
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-label={`${isOpen ? "Tutup" : "Buka"} isi menu ${label}`}
                  onClick={() => setOpen(href, !isOpen)}
                  className={`absolute inset-y-1.5 right-1.5 hidden w-9 place-items-center rounded-[14px] transition lg:grid ${
                    isActive
                      ? "text-white hover:bg-deep-light"
                      : "text-muted hover:bg-line"
                  }`}
                >
                  <span
                    className={`transition-transform ${isOpen ? "" : "-rotate-90"}`}
                  >
                    <Icon name="chevron" size={18} />
                  </span>
                </button>
              )}
            </div>
            {roots && (
              <NavRoots items={roots} isOpen={isOpen} pathname={pathname} />
            )}
          </div>
        );
      })}
    </nav>
  );
}
