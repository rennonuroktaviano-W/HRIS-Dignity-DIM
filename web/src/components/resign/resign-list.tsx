import { REVIEW } from "@/components/reviews/labels";
import Link from "@/components/ui/link";
import { Tag } from "@/components/ui/tag";
import type { listResign } from "@/lib/server/admin/resign";
import { longDate } from "@/utils/format";
import { list } from "@/components/ui/styles";
import { PersonAvatar } from "@/components/ui/person-avatar";

type Row = Awaited<ReturnType<typeof listResign>>["rows"][number];

const columns = "lg:grid-cols-[1.6fr_1fr_1fr_0.8fr] lg:items-center lg:gap-4";

export function ResignList({ rows }: { rows: Row[] }) {
  return (
    <div className={list.frame}>
      <div
        aria-hidden="true"
        className={`${list.head} ${columns}`}
      >
        <span>Nama</span>
        <span>Diajukan</span>
        <span>Hari kerja terakhir</span>
        <span>Status</span>
      </div>
      <ul className={list.body}>
        {rows.map((row) => (
          <li key={row.id}>
            <Link
              href={`/karyawan/resign/${row.id}`}
              className={`grid gap-1 ${list.row} ${columns}`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <PersonAvatar name={row.name} picture={row.picture} />
                <span className="min-w-0">
                  <b className="block font-bold wrap-break-word">{row.name}</b>
                  <span className="block text-[13px] text-muted">
                    {row.position}
                  </span>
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
    </div>
  );
}
