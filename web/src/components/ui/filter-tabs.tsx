import Link from "@/components/ui/link";

export function FilterTabs({
  label,
  items,
}: {
  label: string;
  items: { label: string; count?: number; href: string; isActive: boolean }[];
}) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2">
      {items.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          motion="none"
          aria-current={item.isActive ? "true" : undefined}
          className={`inline-flex h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition ${
            item.isActive
              ? "animate-pill bg-deep text-white"
              : "bg-canvas hover:bg-tint"
          }`}
        >
          {item.label}
          {item.count !== undefined && (
            <span className={item.isActive ? "text-highlight" : "text-muted"}>
              {item.count}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
