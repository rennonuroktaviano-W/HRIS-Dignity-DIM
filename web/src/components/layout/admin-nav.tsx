"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";

const MENU = [
  { href: "/karyawan", label: "Karyawan", icon: "user", count: null },
  { href: "/absen", label: "Absen", icon: "clock", count: "attendance" },
  { href: "/cuti", label: "Cuti/izin", icon: "calendar", count: "leave" },
  { href: "/kantor", label: "Kantor", icon: "building", count: null },
] as const;

export function AdminNav({
  pending,
}: {
  pending: { attendance: number; leave: number };
}) {
  const pathname = usePathname();
  return (
    <nav aria-label="Menu utama" className="relative flex gap-1 lg:flex-col">
      {MENU.map(({ href, label, icon, count }) => {
        const waiting = count ? pending[count] : 0;
        const isActive = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`relative flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-xs transition lg:h-12 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:px-3.5 lg:text-[15px] ${
              isActive
                ? "bg-brand-orange font-bold text-brand-navy"
                : "font-medium text-[#c6d4ef] hover:bg-white/10"
            }`}
          >
            <Icon name={icon} />
            {label}
            {waiting > 0 && (
              <span className="absolute top-1 right-2 rounded-full bg-white px-1.5 text-xs leading-5 font-bold text-brand-navy lg:static lg:ml-auto lg:px-2">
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
