import type { Metadata } from "next";
import Form from "next/form";
import { EmployeeTable } from "@/components/employees/employee-table";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { buttons, list } from "@/components/ui/styles";
import { listEmployees } from "@/lib/server/admin/employees";
import { listOffices } from "@/lib/server/admin/offices";
import { pendingCounts } from "@/lib/server/admin/review";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Karyawan" };

export default async function EmployeesPage({
  searchParams,
}: PageProps<"/karyawan">) {
  const user = await requireHr();
  const { cari, halaman, pilih } = await searchParams;
  const search = typeof cari === "string" ? cari.trim().slice(0, 100) : "";
  // Dari menu Edit karyawan, setiap nama langsung membuka formulirnya.
  const isEditing = pilih === "ubah";
  const [result, offices, pending] = await Promise.all([
    listEmployees(user, search, Number(halaman)),
    listOffices(user),
    pendingCounts(user),
  ]);

  const pageLink = (page: number) =>
    `/karyawan?${new URLSearchParams({
      ...(isEditing && { pilih: "ubah" }),
      ...(search && { cari: search }),
      halaman: String(page),
    })}`;

  return (
    <>
      <PageHeader
        title={isEditing ? "Edit karyawan" : "Karyawan"}
        backHref={isEditing ? "/karyawan" : undefined}
        description={
          search
            ? `${result.total} hasil untuk "${search}"`
            : isEditing
              ? "Pilih karyawan yang mau diubah"
              : `${result.active} karyawan aktif`
        }
      >
        {!isEditing && (
          <>
            <Link href="/karyawan/resign" className={buttons.soft}>
              <Icon name="exit" size={20} />
              Resign
              {pending.resign > 0 && (
                <span className="rounded-full bg-highlight px-2 text-[13px] leading-6">
                  {pending.resign}
                  <span className="sr-only"> menunggu keputusan</span>
                </span>
              )}
            </Link>
            <Link motion="none" href="/karyawan?pilih=ubah" className={buttons.soft}>
              <Icon name="edit" size={20} />
              Edit karyawan
            </Link>
            <Link href="/karyawan/impor" className={buttons.soft}>
              <Icon name="document" size={20} />
              Impor Excel
            </Link>
            <Link href="/karyawan/tambah" className={buttons.primary}>
              <Icon name="plus" size={20} />
              Tambah karyawan
            </Link>
          </>
        )}
      </PageHeader>
      {offices.length === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-warning-soft px-5 py-4 text-warning">
          <p>
            <b className="block">Karyawan belum bisa absen</b>
            Titik kantor belum diisi.
          </p>
          <Link href="/kantor/titik" className={buttons.primary}>
            Isi titik kantor
          </Link>
        </div>
      )}
      <section>
        <Form action="/karyawan" className="mb-4 flex gap-2">
          {isEditing && <input type="hidden" name="pilih" value="ubah" />}
          <SearchField label="Cari nama atau NIK" value={search} />
          <button type="submit" className={buttons.soft}>
            Cari
          </button>
        </Form>
        {result.employees.length > 0 ? (
          <EmployeeTable employees={result.employees} isEditing={isEditing} />
        ) : (
          <p className={list.empty}>
            Tidak ada karyawan yang cocok.
          </p>
        )}
        <Pagination
          page={result.page}
          pages={result.pages}
          summary={`${result.first} sampai ${result.first + result.employees.length - 1} dari ${result.total}`}
          href={pageLink}
        />
      </section>
    </>
  );
}
