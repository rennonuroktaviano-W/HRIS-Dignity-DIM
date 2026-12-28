import { CompanyLogo } from "@/components/company/company-logo";
import { BrandPattern } from "@/components/ui/brand-pattern";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { Tag } from "@/components/ui/tag";
import type { listClients } from "@/lib/server/owner/clients";
import { clientLogoUrl } from "@/utils/logo";

type Row = Awaited<ReturnType<typeof listClients>>["clients"][number];

/** Satu kartu untuk setiap perusahaan, memakai warna pilihannya. */
export function ClientCards({ clients }: { clients: Row[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {clients.map((client) => (
        <li key={client.id} data-theme={client.theme} className="flex">
          <Link
            href={`/pemilik/klien/${client.id}`}
            className="flex w-full flex-col overflow-hidden rounded-[28px] bg-canvas text-content transition hover:bg-tint"
          >
            <span className="relative block h-22 w-full bg-deep">
              <BrandPattern seed={client.id} columns={9} rows={2} />
            </span>
            <span className="relative -mt-8 flex flex-1 flex-col gap-3.5 px-5 pb-5">
              <CompanyLogo
                src={clientLogoUrl(client.id, client.logoPath)}
                name={client.name}
                className="size-16 rounded-[22px] border-4 border-canvas"
              />
              <span className="flex flex-1 items-start justify-between gap-3">
                <span className="min-w-0">
                  <b className="block font-display text-xl leading-6 wrap-break-word">
                    {client.name}
                  </b>
                  <span className="text-sm text-muted">Kode {client.code}</span>
                </span>
                <Tag tone={client.isActive ? "success" : "neutral"}>
                  {client.isActive ? "Aktif" : "Nonaktif"}
                </Tag>
              </span>
              <span className="flex gap-6 text-sm">
                <span>
                  <b className="block text-lg">{client.employees}</b> karyawan
                </span>
                <span>
                  <b className="block text-lg">{client.hr}</b> akun HR
                </span>
              </span>
            </span>
          </Link>
        </li>
      ))}
      <li className="flex">
        <Link
          href="/pemilik/klien/tambah"
          className="grid min-h-60 w-full place-content-center justify-items-center gap-3 rounded-[28px] border-2 border-dashed border-primary font-bold transition hover:bg-canvas"
        >
          <span className="grid size-14 place-items-center rounded-full bg-highlight">
            <Icon name="plus" size={26} />
          </span>
          Buat perusahaan
        </Link>
      </li>
    </ul>
  );
}
