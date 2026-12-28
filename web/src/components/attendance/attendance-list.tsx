import { LEAVE, OUTSIDE, REVIEW } from "@/components/reviews/labels";
import Link from "@/components/ui/link";
import { Tag } from "@/components/ui/tag";
import type { AttendanceRow } from "@/lib/server/admin/attendance";
import { clock, longDate } from "@/utils/format";
import { arrivalLabel, duration } from "@/utils/punctuality";
import { list } from "@/components/ui/styles";
import { PersonAvatar } from "@/components/ui/person-avatar";

const columns =
  "grid-cols-[52px_minmax(0,1fr)] lg:grid-cols-[52px_1.6fr_0.6fr_0.6fr_1.2fr_1.6fr] lg:items-center lg:gap-4";

export function AttendanceList({
  rows,
  isToday = false,
  showDate = false,
}: {
  rows: AttendanceRow[];
  isToday?: boolean;
  showDate?: boolean;
}) {
  return (
    <div className={list.frame}>
      <div aria-hidden="true" className={`${list.head} ${columns}`}>
        <span>Foto</span>
        <span>Nama</span>
        <span>Masuk</span>
        <span>Pulang</span>
        <span>Lokasi</span>
        <span>Status</span>
      </div>
      <ul className={list.body}>
        {rows.map((row) => (
          <li key={row.attendanceId ?? `k${row.employeeId}`}>
            <Link
              href={
                row.attendanceId
                  ? `/absen/${row.attendanceId}`
                  : `/karyawan/${row.employeeId}`
              }
              className={`grid gap-x-4 gap-y-1 ${list.row} ${columns}`}
            >
              <Avatar row={row} />
              <span className="min-w-0">
                <b className="block font-bold wrap-break-word">{row.name}</b>
                <span className="block text-[13px] text-muted">
                  {showDate && row.date ? longDate(row.date) : row.position}
                </span>
              </span>
              <Time label="Masuk" value={row.checkIn} />
              <Time label="Pulang" value={row.checkOut} />
              <span className="col-start-2 min-w-0 wrap-break-word lg:col-start-auto">
                {row.outsideType
                  ? OUTSIDE[row.outsideType]
                  : (row.office ?? "")}
              </span>
              <span className="col-start-2 flex flex-wrap gap-1.5 lg:col-start-auto">
                <Status row={row} isToday={isToday} />
                {row.leftEarly > 0 && (
                  <Tag tone="neutral">
                    {`Pulang ${duration(row.leftEarly)} lebih cepat`}
                  </Tag>
                )}
                {row.review && (
                  <Tag tone={REVIEW[row.review].tone}>
                    {REVIEW[row.review].label}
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

function Status({ row, isToday }: { row: AttendanceRow; isToday: boolean }) {
  switch (row.status) {
    case "present":
      return <Tag tone="success">Tepat waktu</Tag>;
    case "late":
      return <Tag tone="warning">{arrivalLabel("late", row.late)}</Tag>;
    case "leave":
      return <Tag tone="info">{LEAVE[row.leaveType ?? "annual"]}</Tag>;
    case "absent":
      return (
        <Tag tone="neutral">{isToday ? "Belum absen" : "Tidak absen"}</Tag>
      );
  }
}

function Time({ label, value }: { label: string; value: string | null }) {
  return (
    <span
      className={`col-start-2 lg:col-start-auto ${value ? "" : "hidden lg:block"}`}
    >
      <span className="text-muted lg:sr-only">{label} </span>
      {value ? <b className="font-semibold">{clock(value)}</b> : "-"}
    </span>
  );
}

function Avatar({ row }: { row: AttendanceRow }) {
  const frame = "row-span-5 size-13 rounded-[18px] lg:row-span-1";
  if (row.photoId === null) {
    return (
      <PersonAvatar name={row.name} picture={row.picture} className={frame} />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/absen/foto/${row.photoId}`}
      alt=""
      loading="lazy"
      className={`bg-tint object-cover ${frame}`}
    />
  );
}
