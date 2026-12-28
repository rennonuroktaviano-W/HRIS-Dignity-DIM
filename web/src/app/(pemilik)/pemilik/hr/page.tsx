import type { Metadata } from "next";
import Form from "next/form";
import { HrList } from "@/components/clients/hr-list";
import { Icon } from "@/components/ui/icon";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { buttons, list } from "@/components/ui/styles";
import { listHr } from "@/lib/server/owner/hr";
import { requireOwner } from "@/lib/server/owner/session";

export const metadata: Metadata = { title: "Akun HR" };

export default async function HrPage({
  searchParams,
}: PageProps<"/pemilik/hr">) {
  await requireOwner();
  const { cari, halaman } = await searchParams;
  const search = typeof cari === "string" ? cari.trim().slice(0, 100) : "";
  const result = await listHr(search, Number(halaman));

  return (
    <>
      <PageHeader
        title="Akun HR"
        description={
          search
            ? `${result.total} hasil untuk "${search}"`
            : `${result.total} akun bisa mengelola perusahaannya`
        }
      >
        <Link href="/pemilik/hr/tambah" className={buttons.primary}>
          <Icon name="plus" size={20} />
          Buat akun HR
        </Link>
      </PageHeader>
      <section>
        <Form action="/pemilik/hr" className="mb-4 flex gap-2">
          <SearchField label="Cari nama atau perusahaan" value={search} />
          <button type="submit" className={buttons.soft}>
            Cari
          </button>
        </Form>
        {result.accounts.length > 0 ? (
          <HrList accounts={result.accounts} />
        ) : (
          <p className={list.empty}>
            {search ? "Tidak ada akun yang cocok." : "Belum ada akun HR."}
          </p>
        )}
        <Pagination
          page={result.page}
          pages={result.pages}
          summary={`Halaman ${result.page} dari ${result.pages}`}
          href={(page) =>
            `/pemilik/hr?${new URLSearchParams({ ...(search && { cari: search }), halaman: String(page) })}`
          }
        />
      </section>
    </>
  );
}
