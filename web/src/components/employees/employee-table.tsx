import Link from "next/link";
import { Tag } from "@/components/ui/tag";

type Row = {
  id: number;
  name: string;
  number: string;
  position: string;
  office: string | null;
  canWorkOutside: boolean;
  isActive: boolean;
  isHr: boolean;
};

const columns =
  "lg:grid-cols-[1.8fr_1.6fr_1.3fr_0.8fr_0.8fr] lg:items-center lg:gap-4";

export function EmployeeTable({
  employees,
  isEditing,
}: {
  employees: Row[];
  /** Setiap nama langsung membuka formulir ubah data. */
  isEditing: boolean;
}) {
  return (
    <>
      <div
        aria-hidden="true"
        className={`hidden h-9 px-4 text-[13px] text-muted lg:grid ${columns}`}
      >
        <span>Nama</span>
        <span>Jabatan</span>
        <span>Kantor</span>
        <span>Absen luar</span>
        <span>Status</span>
      </div>
      <ul>
        {employees.map((employee) => (
          <li key={employee.id} className="group">
            <Link
              href={`/karyawan/${employee.id}${isEditing ? "/ubah" : ""}`}
              className={`grid min-h-17 gap-1 rounded-2xl px-4 py-3 text-[15px] leading-[21px] transition group-odd:bg-canvas hover:bg-pale ${columns}`}
            >
              <span className="min-w-0">
                <b className="block font-bold wrap-break-word">
                  {employee.name}
                </b>
                <span className="block text-[13px] text-muted">
                  NIK {employee.number}
                </span>
              </span>
              <span className="min-w-0 wrap-break-word">
                {employee.position}
              </span>
              <span className="min-w-0 wrap-break-word">
                {employee.office ?? "Kantor terdekat"}
              </span>
              <span className="hidden lg:block">
                {employee.canWorkOutside ? "Diizinkan" : "Tidak"}
              </span>
              <span className="flex flex-wrap gap-1.5">
                <Tag tone={employee.isActive ? "success" : "neutral"}>
                  {employee.isActive ? "Aktif" : "Nonaktif"}
                </Tag>
                {employee.isHr && <Tag tone="brand">HR</Tag>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
