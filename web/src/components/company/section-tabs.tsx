"use client";

import { usePathname } from "next/navigation";
import Link from "@/components/ui/link";

export function SectionTabs({
  label,
  items,
}: {
  label: string;
  items: { href: string; label: string }[];
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={pathname === item.href ? "page" : undefined}
          className={`inline-flex h-11 items-center rounded-full px-4 text-[15px] transition ${
            pathname === item.href
              ? "animate-pill bg-highlight font-bold"
              : "font-semibold text-muted hover:bg-canvas"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
