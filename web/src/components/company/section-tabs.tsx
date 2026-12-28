"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SectionTabs({
  label,
  items,
}: {
  label: string;
  items: { href: string; label: string }[];
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={pathname === item.href ? "page" : undefined}
          className={`inline-flex h-11 items-center rounded-2xl px-4 text-[15px] font-semibold transition ${
            pathname === item.href
              ? "bg-brand-navy text-white"
              : "bg-white hover:bg-pale"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
