import type { Metadata } from "next";
import { LogoForm } from "@/components/company/logo-form";
import { ProfileForm } from "@/components/company/profile-form";
import { ThemeSection } from "@/components/company/theme-section";
import { FreshOnReturn } from "@/components/ui/fresh-on-return";
import { requireHr } from "@/lib/server/admin/session";
import { findCompanyProfile } from "@/lib/server/company";
import { logoUrl } from "@/utils/logo";

export const metadata: Metadata = { title: "Profil perusahaan" };

export default async function CompanyPage() {
  const user = await requireHr();
  const { logoPath, ...profile } = await findCompanyProfile(user.companyId);
  return (
    <FreshOnReturn>
      <ThemeSection theme={profile.theme} company={profile.name}>
        <LogoForm src={logoUrl(logoPath)} name={profile.name} />
        <ProfileForm profile={profile} />
      </ThemeSection>
    </FreshOnReturn>
  );
}
