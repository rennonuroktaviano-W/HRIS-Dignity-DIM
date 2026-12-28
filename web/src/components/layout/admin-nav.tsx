"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";

const MENU = [
  { href: "/karyawan", label: "Karyawan", icon: "user" },
  { href: "/kantor", label: "Kantor", icon: "building" },
] as const;

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu utama" className="relative flex gap-1 lg:flex-col">
      {MENU.map(({ href, label, icon }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`flex h-12 flex-1 items-center justify-center gap-3 rounded-2xl px-3.5 text-[15px] transition lg:flex-none lg:justify-start ${
              isActive
                ? "bg-brand-orange font-bold text-brand-navy"
                : "font-medium text-[#c6d4ef] hover:bg-white/10"
            }`}
          >
            <Icon name={icon} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
