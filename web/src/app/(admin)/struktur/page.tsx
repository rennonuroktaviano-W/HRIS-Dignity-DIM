import type { Metadata } from "next";
import { cookies } from "next/headers";
import { OrgStructure } from "@/components/structure/org-structure";
import { PageHeader } from "@/components/ui/page-header";
import { requireHr } from "@/lib/server/admin/session";
import { listStructure } from "@/lib/server/admin/structure";
import { findCompanyProfile } from "@/lib/server/company";
import { logoUrl } from "@/utils/logo";
import { STRUCTURE_COOKIE, toStructureMode } from "@/utils/structure-mode";

export const metadata: Metadata = { title: "Struktur" };

export default async function StructurePage() {
  const user = await requireHr();
  const [data, company, cookieStore] = await Promise.all([
    listStructure(user),
    findCompanyProfile(user.companyId),
    cookies(),
  ]);
  return (
    <>
      <PageHeader
        title="Struktur"
        description="BOD, divisi, departemen, lalu anggota. Klik untuk mengubahnya."
      />
      <OrgStructure
        data={data}
        company={{ name: company.name, logo: logoUrl(company.logoPath) }}
        initialMode={toStructureMode(cookieStore.get(STRUCTURE_COOKIE)?.value)}
      />
    </>
  );
}
