import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { EmployeeMenu } from "@/components/employees/employee-menu";
import { EmployeeTable } from "@/components/employees/employee-table";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { buttons, panel } from "@/components/ui/styles";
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
      />
      {!isEditing && <EmployeeMenu pendingResign={pending.resign} />}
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
      <section className={panel}>
        <Form action="/karyawan" className="mb-3 flex gap-2">
          {isEditing && <input type="hidden" name="pilih" value="ubah" />}
          <SearchField label="Cari nama atau NIK" value={search} />
          <button type="submit" className={buttons.soft}>
            Cari
          </button>
        </Form>
        {result.employees.length > 0 ? (
          <EmployeeTable employees={result.employees} isEditing={isEditing} />
        ) : (
          <p className="px-4 py-10 text-center text-muted">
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
