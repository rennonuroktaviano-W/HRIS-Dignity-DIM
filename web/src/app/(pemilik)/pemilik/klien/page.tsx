import type { Metadata } from "next";
import Form from "next/form";
import { ClientCards } from "@/components/clients/client-cards";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { buttons, list } from "@/components/ui/styles";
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
      <section>
        <Form action="/pemilik/klien" className="mb-4 flex gap-2">
          <SearchField label="Cari nama atau kode" value={search} />
          <button type="submit" className={buttons.soft}>
            Cari
          </button>
        </Form>
        {result.clients.length > 0 || !search ? (
          <ClientCards clients={result.clients} />
        ) : (
          <p className={list.empty}>
            Tidak ada perusahaan yang cocok.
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
