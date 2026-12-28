import Link from "next/link";
import { REVIEW } from "@/components/reviews/labels";
import { Tag } from "@/components/ui/tag";
import type { listResign } from "@/lib/server/admin/resign";
import { longDate } from "@/utils/format";

type Row = Awaited<ReturnType<typeof listResign>>["rows"][number];

const columns = "lg:grid-cols-[1.6fr_1fr_1fr_0.8fr] lg:items-center lg:gap-4";

export function ResignList({ rows }: { rows: Row[] }) {
  return (
    <>
      <div
        aria-hidden="true"
        className={`hidden h-9 px-4 text-[13px] text-muted lg:grid ${columns}`}
      >
        <span>Nama</span>
        <span>Diajukan</span>
        <span>Hari kerja terakhir</span>
        <span>Status</span>
      </div>
      <ul>
        {rows.map((row) => (
          <li key={row.id} className="group">
            <Link
              href={`/karyawan/resign/${row.id}`}
              className={`grid min-h-17 gap-1 rounded-2xl px-4 py-3 text-[15px] leading-[21px] transition group-odd:bg-row hover:bg-segment ${columns}`}
            >
              <span className="min-w-0">
                <b className="block font-bold wrap-break-word">{row.name}</b>
                <span className="block text-[13px] text-muted">
                  {row.position}
                </span>
              </span>
              <span>
                <span className="text-muted lg:hidden">Diajukan </span>
                {longDate(row.submittedAt.slice(0, 10))}
              </span>
              <span>
                <span className="text-muted lg:hidden">Terakhir kerja </span>
                {longDate(row.lastDay)}
              </span>
              <span>
                {row.hasLeft ? (
                  <Tag tone="neutral">Sudah keluar</Tag>
                ) : (
                  <Tag tone={REVIEW[row.status].tone}>
                    {REVIEW[row.status].label}
                  </Tag>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
