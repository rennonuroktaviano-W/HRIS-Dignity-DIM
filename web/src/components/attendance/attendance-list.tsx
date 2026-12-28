import Link from "next/link";
import { LEAVE, OUTSIDE, REVIEW } from "@/components/reviews/labels";
import { Tag } from "@/components/ui/tag";
import type { AttendanceRow } from "@/lib/server/admin/attendance";
import { clock, longDate } from "@/utils/format";

const columns =
  "grid-cols-[52px_minmax(0,1fr)] lg:grid-cols-[52px_1.8fr_0.7fr_0.7fr_1.4fr_1.1fr] lg:items-center lg:gap-4";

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
    <>
      <div
        aria-hidden="true"
        className={`hidden h-9 px-4 text-[13px] text-muted lg:grid ${columns}`}
      >
        <span>Foto</span>
        <span>Nama</span>
        <span>Masuk</span>
        <span>Pulang</span>
        <span>Lokasi</span>
        <span>Status</span>
      </div>
      <ul>
        {rows.map((row) => (
          <li
            key={row.attendanceId ?? `k${row.employeeId}`}
            className="group"
          >
            <Link
              href={
                row.attendanceId
                  ? `/absen/${row.attendanceId}`
                  : `/karyawan/${row.employeeId}`
              }
              className={`grid min-h-17 gap-x-4 gap-y-1 rounded-2xl px-4 py-3 text-[15px] leading-[21px] transition group-odd:bg-row hover:bg-segment ${columns}`}
            >
              <Avatar photoId={row.photoId} name={row.name} />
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
    </>
  );
}

function Status({ row, isToday }: { row: AttendanceRow; isToday: boolean }) {
  switch (row.status) {
    case "present":
      return <Tag tone="success">Tepat waktu</Tag>;
    case "late":
      return <Tag tone="warning">Terlambat</Tag>;
    case "leave":
      return <Tag tone="brand">{LEAVE[row.leaveType ?? "annual"]}</Tag>;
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

function Avatar({ photoId, name }: { photoId: number | null; name: string }) {
  const frame =
    "row-span-5 size-13 rounded-2xl bg-segment lg:row-span-1";
  if (photoId === null) {
    return (
      <span
        aria-hidden="true"
        className={`grid place-items-center text-lg font-bold text-silver ${frame}`}
      >
        {name.charAt(0)}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/absen/foto/${photoId}`}
      alt=""
      loading="lazy"
      className={`object-cover ${frame}`}
    />
  );
}
