import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { ProgressBar } from "@/components/services/progress-bar";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchField } from "@/components/ui/search-field";
import { buttons, panel } from "@/components/ui/styles";
import { listCompanyDocuments } from "@/lib/server/admin/documents";
import { readListInput } from "@/lib/server/admin/requests";
import { requireHr } from "@/lib/server/admin/session";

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
        backHref="/layanan"
      />
      <section className={panel}>
        <Form action={PATH} className="mb-3 flex gap-2">
          <SearchField label="Cari nama atau NIK" value={input.search} />
          <button type="submit" className={buttons.soft}>
            Cari
          </button>
        </Form>
        {result.rows.length === 0 && (
          <p className="py-8 text-center text-muted">
            Tidak ada karyawan yang cocok.
          </p>
        )}
        <ul>
          {result.rows.map((row) => (
            <li key={row.id} className="group">
              <Link
                href={`/karyawan/${row.id}#dokumen`}
                className="grid min-h-17 items-center gap-x-6 gap-y-2 rounded-2xl px-4 py-3 text-[15px] leading-[21px] transition group-odd:bg-row hover:bg-segment md:grid-cols-2"
              >
                <span className="min-w-0">
                  <b className="block font-bold wrap-break-word">{row.name}</b>
                  <span className="block text-[13px] text-muted">
                    NIK {row.number}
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
