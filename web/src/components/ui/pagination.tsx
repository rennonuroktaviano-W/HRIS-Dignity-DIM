import Link from "@/components/ui/link";
import { buttons } from "./styles";

export function Pagination({
  page,
  pages,
  summary,
  href,
}: {
  page: number;
  pages: number;
  summary: string;
  href: (page: number) => string;
}) {
  if (pages <= 1) return null;
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
      <span>{summary}</span>
      <span className="flex gap-2">
        {page > 1 && (
          <Link motion="none" href={href(page - 1)} className={buttons.soft}>
            Sebelumnya
          </Link>
        )}
        {page < pages && (
          <Link motion="none" href={href(page + 1)} className={buttons.soft}>
            Berikutnya
          </Link>
        )}
      </span>
    </div>
  );
}
