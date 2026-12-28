import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { EmployeeTable } from "@/components/employees/employee-table";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { buttons, panel } from "@/components/ui/styles";
import { listEmployees } from "@/lib/server/admin/employees";
import { listOffices } from "@/lib/server/admin/offices";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Karyawan" };

export default async function EmployeesPage({
  searchParams,
}: PageProps<"/karyawan">) {
  const user = await requireHr();
  const { cari, halaman } = await searchParams;
  const search = typeof cari === "string" ? cari.trim().slice(0, 100) : "";
  const [result, offices] = await Promise.all([
    listEmployees(user, search, Number(halaman)),
    listOffices(user),
  ]);

  const pageLink = (page: number) =>
    `/karyawan?${new URLSearchParams({ ...(search && { cari: search }), halaman: String(page) })}`;

  return (
    <>
      <PageHeader
        title="Karyawan"
        description={
          search
            ? `${result.total} hasil untuk "${search}"`
            : `${result.active} karyawan aktif`
        }
      >
        <Link href="/karyawan/tambah" className={buttons.primary}>
          <Icon name="plus" size={20} />
          Tambah karyawan
        </Link>
      </PageHeader>
      {offices.length === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-warning-soft px-5 py-4 text-warning">
          <p>
            <b className="block">Karyawan belum bisa absen</b>
            Titik kantor belum diisi.
          </p>
          <Link href="/kantor" className={buttons.primary}>
            Isi titik kantor
          </Link>
        </div>
      )}
      <section className={panel}>
        <Form action="/karyawan" className="mb-3 flex gap-2">
          <label className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-2xl bg-field px-4 text-muted focus-within:ring-2 focus-within:ring-brand sm:max-w-sm">
            <Icon name="search" size={20} />
            <input
              key={search}
              type="search"
              name="cari"
              defaultValue={search}
              aria-label="Cari nama atau NIK"
              placeholder="Cari nama atau NIK"
              className="min-w-0 flex-1 bg-transparent text-base text-brand-navy outline-none placeholder:text-muted"
            />
          </label>
          <button type="submit" className={buttons.soft}>
            Cari
          </button>
        </Form>
        {result.employees.length > 0 ? (
          <EmployeeTable employees={result.employees} />
        ) : (
          <p className="px-4 py-10 text-center text-muted">
            Tidak ada karyawan yang cocok.
          </p>
        )}
        {result.pages > 1 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
            <span>
              {result.first} sampai{" "}
              {result.first + result.employees.length - 1} dari {result.total}
            </span>
            <span className="flex gap-2">
              {result.page > 1 && (
                <Link
                  href={pageLink(result.page - 1)}
                  className={buttons.soft}
                >
                  Sebelumnya
                </Link>
              )}
              {result.page < result.pages && (
                <Link
                  href={pageLink(result.page + 1)}
                  className={buttons.soft}
                >
                  Berikutnya
                </Link>
              )}
            </span>
          </div>
        )}
      </section>
    </>
  );
}
