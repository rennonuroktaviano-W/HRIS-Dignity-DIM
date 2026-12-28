import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteRegulation } from "@/components/company/delete-regulation";
import { RegulationDocument } from "@/components/company/regulation-document";
import Link from "@/components/ui/link";
import { PageHeader } from "@/components/ui/page-header";
import { buttons, heading } from "@/components/ui/styles";
import { parseId } from "@/lib/server/admin/id";
import { requireHr } from "@/lib/server/admin/session";
import { findCompanyProfile } from "@/lib/server/company";
import { listRegulations } from "@/lib/server/regulations";
import { roman } from "@/utils/format";
import { logoUrl } from "@/utils/logo";

export const metadata: Metadata = { title: "Peraturan perusahaan" };

export default async function RegulationPage({
  params,
}: PageProps<"/kantor/peraturan/[id]">) {
  const user = await requireHr();
  const id = parseId((await params).id);
  const [[regulation], company] = await Promise.all([
    id ? listRegulations(user, id) : [],
    findCompanyProfile(user.companyId),
  ]);
  if (!regulation) notFound();
  const hasChapters = regulation.chapters.length > 0;
  return (
    <>
      <PageHeader
        title={regulation.title}
        description="Seperti ini yang dibaca karyawan di aplikasi"
        backHref="/kantor/peraturan"
      >
        <div className="flex flex-wrap gap-2">
          {regulation.size !== null && (
            <a
              href={`/kantor/peraturan/${regulation.id}/file`}
              target="_blank"
              rel="noreferrer"
              className={buttons.soft}
            >
              Buka PDF
            </a>
          )}
          <Link
            href={`/kantor/peraturan/${regulation.id}/ubah`}
            className={buttons.primary}
          >
            Ubah
          </Link>
          <DeleteRegulation id={regulation.id} title={regulation.title} />
        </div>
      </PageHeader>
      <div
        className={`grid items-start gap-5 ${hasChapters ? "xl:grid-cols-[260px_minmax(0,1fr)]" : ""}`}
      >
        {hasChapters && (
          <nav aria-label="Daftar isi" className="xl:sticky xl:top-5">
            <h2 className={`${heading} mb-2`}>Daftar isi</h2>
            <ol className="grid gap-1">
              {regulation.chapters.map((chapter, index) => (
                <li key={index}>
                  <a
                    href={`#bab-${index + 1}`}
                    className="flex gap-3 rounded-2xl px-3 py-2.5 text-[15px] transition hover:bg-canvas"
                  >
                    <b className="w-8 shrink-0 text-primary">
                      {roman(index + 1)}
                    </b>
                    <span className="min-w-0 wrap-break-word">
                      {chapter.title}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <RegulationDocument
          regulation={regulation}
          company={company.name}
          logo={logoUrl(company.logoPath)}
        />
      </div>
    </>
  );
}
