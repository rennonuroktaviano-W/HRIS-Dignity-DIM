import Link from "@/components/ui/link";
import { Tag } from "@/components/ui/tag";
import { list } from "@/components/ui/styles";
import { PersonAvatar } from "@/components/ui/person-avatar";

type Row = {
  id: number;
  name: string;
  picture: string | null;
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
    <div className={list.frame}>
      <div
        aria-hidden="true"
        className={`${list.head} ${columns}`}
      >
        <span>Nama</span>
        <span>Jabatan</span>
        <span>Kantor</span>
        <span>Absen luar</span>
        <span>Status</span>
      </div>
      <ul className={list.body}>
        {employees.map((employee) => (
          <li key={employee.id}>
            <Link
              href={`/karyawan/${employee.id}${isEditing ? "/ubah" : ""}`}
              className={`grid gap-1 ${list.row} ${columns}`}
            >
              <span className="flex min-w-0 items-center gap-3">
                <PersonAvatar name={employee.name} picture={employee.picture} />
                <span className="min-w-0">
                  <b className="block font-bold wrap-break-word">{employee.name}</b>
                  <span className="block text-[13px] text-muted">
                    NIK {employee.number}
                  </span>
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
    </div>
  );
}
