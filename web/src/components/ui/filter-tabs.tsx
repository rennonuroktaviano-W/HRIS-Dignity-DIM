import Link from "next/link";

export function FilterTabs({
  label,
  items,
}: {
  label: string;
  items: { label: string; count: number; href: string; isActive: boolean }[];
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          aria-current={item.isActive ? "true" : undefined}
          className={`inline-flex h-11 items-center gap-2 rounded-2xl px-4 text-[15px] font-semibold transition ${
            item.isActive
              ? "bg-brand-navy text-white"
              : "bg-white hover:bg-pale"
          }`}
        >
          {item.label}
          <span className={item.isActive ? "text-brand-sky" : "text-muted"}>
            {item.count}
          </span>
        </Link>
      ))}
    </nav>
  );
}
