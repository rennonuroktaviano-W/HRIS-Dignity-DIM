import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { ClientTable } from "@/components/clients/client-table";
import { Icon } from "@/components/ui/icon";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { buttons, panel } from "@/components/ui/styles";
import { listClients } from "@/lib/server/owner/clients";
import { requireOwner } from "@/lib/server/owner/session";

export const metadata: Metadata = { title: "Perusahaan" };

export default async function ClientsPage({
  searchParams,
}: PageProps<"/pemilik/klien">) {
  await requireOwner();
  const { cari, halaman } = await searchParams;
  const search = typeof cari === "string" ? cari.trim().slice(0, 100) : "";
  const result = await listClients(search, Number(halaman));

  return (
    <>
      <PageHeader
        title="Perusahaan"
        description={
          search
            ? `${result.total} hasil untuk "${search}"`
            : `${result.active} perusahaan memakai Dignity HRIS`
        }
      >
        <Link href="/pemilik/klien/tambah" className={buttons.primary}>
          <Icon name="plus" size={20} />
          Buat perusahaan
        </Link>
      </PageHeader>
      <section className={panel}>
        <Form action="/pemilik/klien" className="mb-3 flex gap-2">
          <SearchField label="Cari nama atau kode" value={search} />
          <button type="submit" className={buttons.soft}>
            Cari
          </button>
        </Form>
        {result.clients.length > 0 ? (
          <ClientTable clients={result.clients} />
        ) : (
          <p className="px-4 py-10 text-center text-muted">
            {search ? "Tidak ada perusahaan yang cocok." : "Belum ada perusahaan."}
          </p>
        )}
        <Pagination
          page={result.page}
          pages={result.pages}
          summary={`Halaman ${result.page} dari ${result.pages}`}
          href={(page) =>
            `/pemilik/klien?${new URLSearchParams({ ...(search && { cari: search }), halaman: String(page) })}`
          }
        />
      </section>
    </>
  );
}
