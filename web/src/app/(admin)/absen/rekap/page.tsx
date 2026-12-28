import type { Metadata } from "next";
import Form from "next/form";
import { RecapTable } from "@/components/attendance/recap-table";
import { SelectField } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { buttons, panel } from "@/components/ui/styles";
import { monthlyRecap } from "@/lib/server/admin/recap";
import { requireHr } from "@/lib/server/admin/session";
import { longDate, longMonth } from "@/utils/format";

export const metadata: Metadata = { title: "Rekap absen" };

export default async function RecapPage({
  searchParams,
}: PageProps<"/absen/rekap">) {
  const user = await requireHr();
  const recap = await monthlyRecap(user, (await searchParams).bulan);

  return (
    <>
      <PageHeader
        title="Rekap absen"
        description={`${longMonth(recap.month)}, ${recap.workingDays} hari kerja sampai ${longDate(recap.until)}`}
        backHref="/absen"
      >
        {/* Tautan biasa, karena alamat ini mengirim file. */}
        <a
          href={`/absen/rekap/unduh?bulan=${recap.month}`}
          download
          className={buttons.primary}
        >
          <Icon name="download" size={20} />
          Unduh Excel
        </a>
      </PageHeader>
      <section className={panel}>
        <Form action="/absen/rekap" className="mb-4 flex items-center gap-2">
          <div className="w-52">
            <SelectField
              key={recap.month}
              label="Bulan"
              name="bulan"
              defaultValue={recap.month}
            >
              {recap.months.map((month) => (
                <option key={month} value={month}>
                  {longMonth(month)}
                </option>
              ))}
            </SelectField>
          </div>
          <button type="submit" className={buttons.soft}>
            Tampilkan
          </button>
        </Form>
        <RecapTable rows={recap.rows} />
        <p className="mt-4 px-1 text-[13px] text-muted">
          Hadir sudah termasuk terlambat dan absen luar yang ditolak. Tidak
          absen dihitung dari hari kerja yang sudah lewat, sejak karyawan
          terdaftar di Dignity.
        </p>
      </section>
    </>
  );
}
