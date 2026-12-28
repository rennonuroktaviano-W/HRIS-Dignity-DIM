import Link from "@/components/ui/link";
import type { Recap } from "@/lib/server/admin/recap";

const COLUMNS = [
  ["present", "Hadir"],
  ["late", "Terlambat"],
  ["annual", "Cuti"],
  ["permit", "Izin"],
  ["sick", "Sakit"],
  ["absent", "Tidak absen"],
  ["rejected", "Luar ditolak"],
] as const;

export function RecapTable({ rows }: { rows: Recap["rows"] }) {
  return (
    <div className="overflow-x-auto rounded-[24px] border border-line" tabIndex={0} role="region" aria-label="Rekap absen">
      <table className="w-full min-w-[820px] text-[15px]">
        <thead>
          <tr className="text-[13px] text-muted">
            <th scope="col" className="px-5 py-3 text-left font-normal">
              Nama
            </th>
            {COLUMNS.map(([key, label]) => (
              <th key={key} scope="col" className="px-3 py-3 text-right last:pr-5 font-normal">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-line transition hover:bg-canvas">
              <th
                scope="row"
                className="px-5 py-3 text-left font-normal"
              >
                <Link
                  href={`/karyawan/${row.id}`}
                  className="font-bold hover:underline"
                >
                  {row.name}
                </Link>
                <span className="block text-[13px] text-muted">
                  {row.division}
                  {!row.isActive && ", nonaktif"}
                </span>
              </th>
              {COLUMNS.map(([key]) => (
                <td
                  key={key}
                  className={`px-3 py-3 text-right tabular-nums last:pr-5 ${row[key] ? "font-semibold" : "text-muted"}`}
                >
                  {row[key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
