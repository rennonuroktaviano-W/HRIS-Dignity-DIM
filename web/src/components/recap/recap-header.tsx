import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { buttons } from "@/components/ui/styles";
import type { RecapRange } from "@/lib/server/admin/recap";
import { rangeLabel, rangeQuery } from "@/utils/date-range";
import { RangePicker } from "./range-picker";

/** Judul, tombol PDF, dan pilihan waktu di halaman rekap. */
export function RecapHeader({
  title,
  range,
  path,
  backHref,
  person,
  employeeId,
  workingDays,
}: {
  title: string;
  range: RecapRange;
  path: string;
  backHref: string;
  person?: { name: string; picture: string | null };
  /** Hanya untuk rekap satu karyawan. */
  employeeId?: number;
  workingDays: number;
}) {
  return (
    <>
      <PageHeader
        title={title}
        description={`${rangeLabel(range)}, ${workingDays} hari kerja`}
        backHref={backHref}
        person={person}
      >
        {/* Tautan biasa, karena alamat ini mengirim file. */}
        <a
          href={`/absen/rekap/unduh?${rangeQuery(range)}${employeeId ? `&karyawan=${employeeId}` : ""}`}
          download
          className={buttons.primary}
        >
          <Icon name="download" size={20} />
          Unduh PDF
        </a>
      </PageHeader>
      <RangePicker
        path={path}
        range={range}
        today={range.today}
        since={range.since}
      />
      {range.isCut && (
        <p role="status" className="-mt-2 px-1 text-[15px] text-muted">
          Sekali tarik paling lama satu tahun, jadi tanggal awalnya disesuaikan.
        </p>
      )}
    </>
  );
}
