import type { Metadata } from "next";
import Form from "next/form";
import { ProgressBar } from "@/components/services/progress-bar";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { buttons, list } from "@/components/ui/styles";
import { listCompanyDocuments } from "@/lib/server/admin/documents";
import { readListInput } from "@/lib/server/admin/requests";
import { requireHr } from "@/lib/server/admin/session";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { ServiceTabs } from "@/components/services/service-tabs";

export const metadata: Metadata = { title: "Dokumen karyawan" };

const PATH = "/layanan/dokumen";

export default async function DocumentsPage({
  searchParams,
}: PageProps<"/layanan/dokumen">) {
  const user = await requireHr();
  const input = readListInput(await searchParams);
  const result = await listCompanyDocuments(user, input);
  return (
    <>
      <PageHeader
        title="Dokumen karyawan"
        description="Diunggah karyawan dari aplikasi"
      />
      <ServiceTabs />
      <section>
        <Form action={PATH} className="mb-4 flex gap-2">
          <SearchField label="Cari nama atau NIK" value={input.search} />
          <button type="submit" className={buttons.soft}>
            Cari
          </button>
        </Form>
        {result.rows.length === 0 && (
          <p className={list.empty}>
            Tidak ada karyawan yang cocok.
          </p>
        )}
        <ul className={`${list.frame} ${list.body} empty:hidden`}>
          {result.rows.map((row) => (
            <li key={row.id}>
              <Link
                href={`/karyawan/${row.id}?bagian=dokumen`}
                className={`grid items-center gap-x-6 gap-y-2 md:grid-cols-2 ${list.row}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <PersonAvatar name={row.name} picture={row.picture} />
                  <span className="min-w-0">
                    <b className="block font-bold wrap-break-word">{row.name}</b>
                    <span className="block text-[13px] text-muted">
                      NIK {row.number}
                    </span>
                  </span>
                </span>
                <ProgressBar
                  percent={row.percent}
                  label={
                    row.missing.length > 0
                      ? `Belum ada ${row.missing.join(", ")}`
                      : "Lengkap"
                  }
                />
              </Link>
            </li>
          ))}
        </ul>
        <Pagination
          page={result.page}
          pages={result.pages}
          summary={`Halaman ${result.page} dari ${result.pages}`}
          href={(next) =>
            `${PATH}?${new URLSearchParams({
              ...(input.search && { cari: input.search }),
              halaman: String(next),
            })}`
          }
        />
      </section>
    </>
  );
}
