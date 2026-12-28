import type { Metadata } from "next";
import { LogoForm } from "@/components/company/logo-form";
import { ProfileForm } from "@/components/company/profile-form";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { requireHr } from "@/lib/server/admin/session";
import { findCompanyProfile } from "@/lib/server/company";
import { logoUrl } from "@/utils/logo";

export const metadata: Metadata = { title: "Profil perusahaan" };

export default async function CompanyPage() {
  const user = await requireHr();
  const { logoPath, ...profile } = await findCompanyProfile(user.companyId);
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
      <FreshOnReturn>
        <LogoForm src={logoUrl(logoPath)} name={profile.name} />
      </FreshOnReturn>
      <FreshOnReturn>
        <ProfileForm profile={profile} />
      </FreshOnReturn>
    </div>
  );
}
