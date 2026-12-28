import type { Metadata } from "next";
import { OfficeForm } from "@/components/offices/office-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { buttons, panel } from "@/components/ui/styles";
import { listOffices } from "@/lib/server/admin/offices";
import { requireHr } from "@/lib/server/admin/session";

export const metadata: Metadata = { title: "Titik absen" };

const NEW = "baru";

export default async function OfficesPage({
  searchParams,
}: PageProps<"/kantor/titik">) {
  const user = await requireHr();
  const [offices, { id }] = await Promise.all([
    listOffices(user),
    searchParams,
  ]);
  const selected =
    id === NEW
      ? undefined
      : (offices.find((office) => String(office.id) === id) ?? offices[0]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[15px] text-muted">
          Karyawan absen di dalam lingkaran kantornya.
        </p>
        {offices.length > 0 && (
          <Link href={`/kantor/titik?id=${NEW}`} className={buttons.primary}>
            <Icon name="plus" size={20} />
            Tambah kantor
          </Link>
        )}
      </div>
      <div
        className={`grid items-start gap-5 ${offices.length > 0 ? "xl:grid-cols-[280px_minmax(0,1fr)]" : ""}`}
      >
        {offices.length > 0 && (
          <nav aria-label="Daftar kantor" className={`${panel} grid gap-2.5`}>
            {offices.map((office) => (
              <Link
                key={office.id}
                href={`/kantor/titik?id=${office.id}`}
                aria-current={office === selected ? "true" : undefined}
                className={`rounded-[18px] px-4 py-3.5 transition ${office === selected ? "bg-tint" : "bg-field hover:bg-tint"}`}
              >
                <span className="block text-[15px] font-bold wrap-break-word">
                  {office.name}
                </span>
                <span className="block text-[13px] text-muted">
                  {office.radius} meter
                  {office.employees > 0 && `, ${office.employees} karyawan`}
                </span>
              </Link>
            ))}
          </nav>
        )}
        <FreshOnReturn key={selected?.id ?? NEW}>
          <OfficeForm office={selected} />
        </FreshOnReturn>
      </div>
    </>
  );
}
