"use client";

import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { SERVICES } from "@/utils/services";

/** Pindah layanan di layar sempit. Di layar lebar, isinya ada di sidebar. */
export function ServiceTabs() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Jenis layanan"
      className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-7 sm:px-7 lg:hidden"
    >
      {SERVICES.map(({ href, label, icon }) => (
        <Link
          key={href}
          href={href}
          ref={(tab) => {
            if (tab && pathname === href) {
              tab.scrollIntoView({ block: "nearest", inline: "center" });
            }
          }}
          aria-current={pathname === href ? "page" : undefined}
          className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] transition ${
            pathname === href
              ? "animate-pill bg-highlight font-bold"
              : "bg-canvas font-semibold text-muted hover:bg-tint"
          }`}
        >
          <Icon name={icon} size={18} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
