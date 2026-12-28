import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { AttendanceList } from "@/components/attendance/attendance-list";
import { Icon } from "@/components/ui/icon";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { buttons, panel } from "@/components/ui/styles";
import {
  dailyAttendance,
  pendingAttendance,
  type DayStatus,
} from "@/lib/server/admin/attendance";
import { requireHr } from "@/lib/server/admin/session";
import { longDate } from "@/utils/format";

export const metadata: Metadata = { title: "Absen" };

export default async function AttendancePage({
  searchParams,
}: PageProps<"/absen">) {
  const user = await requireHr();
  const { cari, tanggal, status, halaman } = await searchParams;
  const search = typeof cari === "string" ? cari.trim().slice(0, 100) : "";
  const [day, waiting] = await Promise.all([
    dailyAttendance(user, {
      date: tanggal,
      search,
      status,
      page: Number(halaman),
    }),
    pendingAttendance(user),
  ]);
  const isToday = day.date === day.today;
  const link = (filter: DayStatus | null, page = 1) =>
    `/absen?${new URLSearchParams({
      tanggal: day.date,
      ...(search && { cari: search }),
      ...(filter && { status: filter }),
      ...(page > 1 && { halaman: String(page) }),
    })}`;
  const tabs: [string, DayStatus | null, number][] = [
    ["Semua", null, Object.values(day.counts).reduce((a, b) => a + b, 0)],
    ["Tepat waktu", "present", day.counts.present],
    ["Terlambat", "late", day.counts.late],
    ["Cuti/izin", "leave", day.counts.leave],
    [isToday ? "Belum absen" : "Tidak absen", "absent", day.counts.absent],
  ];

  return (
    <>
      <PageHeader
        title="Absen"
        description={`${longDate(day.date, true)}${day.dayOff ? `, ${day.dayOff}` : ""}`}
      >
        <Link
          href={`/absen/rekap?bulan=${day.date.slice(0, 7)}`}
          className={buttons.primary}
        >
          <Icon name="calendar" size={20} />
          Rekap bulanan
        </Link>
      </PageHeader>
      {waiting.length > 0 && (
        <section className={panel}>
          <h2 className="mb-3 text-[19px] font-bold">
            Absen luar yang perlu diperiksa
          </h2>
          <AttendanceList rows={waiting} showDate />
        </section>
      )}
      <FilterTabs
        label="Saring status"
        items={tabs.map(([label, value, count]) => ({
          label,
          count,
          href: link(value),
          isActive: day.status === value,
        }))}
      />
      <section className={panel}>
        <Form action="/absen" className="mb-3 flex flex-wrap gap-2">
          <input
            key={day.date}
            type="date"
            name="tanggal"
            aria-label="Tanggal"
            defaultValue={day.date}
            max={day.today}
            className="h-12 rounded-2xl bg-field px-4 text-base font-semibold outline-none focus:ring-2 focus:ring-brand"
          />
          {day.status && (
            <input type="hidden" name="status" value={day.status} />
          )}
          <SearchField label="Cari nama" value={search} />
          <button type="submit" className={buttons.soft}>
            Tampilkan
          </button>
        </Form>
        {day.rows.length > 0 ? (
          <AttendanceList rows={day.rows} isToday={isToday} />
        ) : (
          <p className="px-4 py-10 text-center text-muted">
            Tidak ada karyawan yang cocok.
          </p>
        )}
        <Pagination
          page={day.page}
          pages={day.pages}
          summary={`Halaman ${day.page} dari ${day.pages}`}
          href={(page) => link(day.status, page)}
        />
      </section>
    </>
  );
}
