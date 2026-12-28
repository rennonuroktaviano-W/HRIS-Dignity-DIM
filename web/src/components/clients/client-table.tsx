import Link from "next/link";
import { Tag } from "@/components/ui/tag";
import type { listClients } from "@/lib/server/owner/clients";

type Row = Awaited<ReturnType<typeof listClients>>["clients"][number];

const columns = "lg:grid-cols-[2fr_1fr_1fr_1.4fr_0.8fr] lg:items-center lg:gap-4";

export function ClientTable({ clients }: { clients: Row[] }) {
  return (
    <>
      <div
        aria-hidden="true"
        className={`hidden h-9 px-4 text-[13px] text-muted lg:grid ${columns}`}
      >
        <span>Perusahaan</span>
        <span>Kode</span>
        <span>Karyawan</span>
        <span>HR</span>
        <span>Status</span>
      </div>
      <ul>
        {clients.map((client) => (
          <li key={client.id} className="group">
            <Link
              href={`/pemilik/klien/${client.id}`}
              className={`grid min-h-17 gap-1 rounded-2xl px-4 py-3 text-[15px] leading-[21px] transition group-odd:bg-row hover:bg-segment ${columns}`}
            >
              <b className="min-w-0 font-bold wrap-break-word">{client.name}</b>
              <span>{client.code}</span>
              <span>{client.employees} orang</span>
              <span className="min-w-0 wrap-break-word">
                {client.hr ?? "Belum ada HR"}
              </span>
              <span>
                <Tag tone={client.isActive ? "success" : "neutral"}>
                  {client.isActive ? "Aktif" : "Nonaktif"}
                </Tag>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
