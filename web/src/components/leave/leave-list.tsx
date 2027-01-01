import { LEAVE, REVIEW } from "@/components/reviews/labels";
import Link from "@/components/ui/link";
import { Tag } from "@/components/ui/tag";
import type { listLeave } from "@/lib/server/admin/leave";
import { dateRange } from "@/utils/format";
import { list } from "@/components/ui/styles";
import { PersonAvatar } from "@/components/ui/person-avatar";

type Row = Awaited<ReturnType<typeof listLeave>>["rows"][number];

const APPROVER: Record<Row["sendTo"], string> = {
  head: "Head divisi",
  deputy: "Head pengganti",
  employee: "Karyawan",
  hr: "HR",
};

const columns =
  "lg:grid-cols-[1.6fr_0.6fr_2fr_0.7fr_1fr] lg:items-center lg:gap-4";

export function LeaveList({ rows }: { rows: Row[] }) {
  return (
    <div className={list.frame}>
      <div
        aria-hidden="true"
        className={`${list.head} ${columns}`}
      >
        <span>Nama</span>
        <span>Jenis</span>
        <span>Tanggal</span>
        <span>Lama</span>
        <span>Status</span>
      </div>
      <ul className={list.body}>
        {rows.map((row) => (
          <li key={row.id}>
            <Link
              href={`/cuti/${row.id}`}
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
              <span>{LEAVE[row.type]}</span>
              <span className="min-w-0">{dateRange(row.start, row.end)}</span>
              <span>{row.days} hari</span>
              <span className="flex flex-wrap gap-1.5">
                <Tag tone={REVIEW[row.status].tone}>
                  {REVIEW[row.status].label}
                </Tag>
                {row.approver && (
                  <span className="text-[13px] text-muted">
                    {APPROVER[row.sendTo]}:{" "}
                    {row.approver}
                  </span>
                )}
                {row.hasPhoto && <Tag tone="brand">Ada foto</Tag>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
