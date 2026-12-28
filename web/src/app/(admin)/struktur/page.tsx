import type { Metadata } from "next";
import { OrgTree } from "@/components/structure/org-tree";
import { PageHeader } from "@/components/ui/page-header";
import { requireHr } from "@/lib/server/admin/session";
import { listStructure } from "@/lib/server/admin/structure";
import { findCompanyProfile } from "@/lib/server/company";
import { logoUrl } from "@/utils/logo";

export const metadata: Metadata = { title: "Struktur" };

export default async function StructurePage() {
  const user = await requireHr();
  const [data, company] = await Promise.all([
    listStructure(user),
    findCompanyProfile(user.companyId),
  ]);
  return (
    <>
      <PageHeader
        title="Struktur"
        description="Departemen, divisi, head divisi, dan jabatan. Klik kartu untuk mengubahnya."
      />
      <OrgTree
        data={data}
        company={{ name: company.name, logo: logoUrl(company.logoPath) }}
      />
    </>
  );
}
