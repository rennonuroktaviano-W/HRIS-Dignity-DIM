import Link from "next/link";
import { LEAVE, REVIEW } from "@/components/reviews/labels";
import { Tag } from "@/components/ui/tag";
import type { listLeave } from "@/lib/server/admin/leave";
import { dateRange } from "@/utils/format";

type Row = Awaited<ReturnType<typeof listLeave>>["rows"][number];

const columns =
  "lg:grid-cols-[1.6fr_0.6fr_2fr_0.7fr_1fr] lg:items-center lg:gap-4";

export function LeaveList({ rows }: { rows: Row[] }) {
  return (
    <>
      <div
        aria-hidden="true"
        className={`hidden h-9 px-4 text-[13px] text-muted lg:grid ${columns}`}
      >
        <span>Nama</span>
        <span>Jenis</span>
        <span>Tanggal</span>
        <span>Lama</span>
        <span>Status</span>
      </div>
      <ul>
        {rows.map((row) => (
          <li key={row.id} className="group">
            <Link
              href={`/cuti/${row.id}`}
              className={`grid min-h-17 gap-1 rounded-2xl px-4 py-3 text-[15px] leading-[21px] transition group-odd:bg-canvas hover:bg-pale ${columns}`}
            >
              <span className="min-w-0">
                <b className="block font-bold wrap-break-word">{row.name}</b>
                <span className="block text-[13px] text-muted">
                  {row.position}
                </span>
              </span>
              <span>{LEAVE[row.type]}</span>
              <span className="min-w-0">{dateRange(row.start, row.end)}</span>
              <span>{row.days} hari</span>
              <span className="flex flex-wrap gap-1.5">
                <Tag tone={REVIEW[row.status].tone}>
                  {REVIEW[row.status].label}
                </Tag>
                {row.hasPhoto && <Tag tone="brand">Ada foto</Tag>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
