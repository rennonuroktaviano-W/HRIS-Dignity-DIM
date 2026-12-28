import { Suspense } from "react";
import { logoutAction } from "@/app/login/actions";
import { CompanyLogo } from "@/components/company/company-logo";
import { AdminNav } from "@/components/layout/admin-nav";
import { AppShell, ShellBrand } from "@/components/layout/app-shell";
import { LogoutButton } from "@/components/layout/logout-button";
import { AppTheme } from "@/components/ui/app-theme";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { findEmployee } from "@/lib/server/admin/employees";
import { pendingCounts } from "@/lib/server/admin/review";
import { requireHr } from "@/lib/server/admin/session";
import { findCompanyProfile } from "@/lib/server/company";
import { logoUrl } from "@/utils/logo";

export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={<AppTheme name="menunggu" />}>
        <CompanyTheme />
      </Suspense>
      <AppShell
        brand={<Brand />}
        menu={<Menu />}
        account={<Account />}
        logout={<LogoutButton action={logoutAction} loginPath="/login" />}
      >
        {children}
      </AppShell>
    </>
  );
}

async function findCompany() {
  return findCompanyProfile((await requireHr()).companyId);
}

async function CompanyTheme() {
  return <AppTheme name={(await findCompany()).theme} />;
}

async function Brand() {
  const { name, logoPath } = await findCompany();
  return (
    <ShellBrand
      logo={
        <CompanyLogo
          src={logoUrl(logoPath)}
          name={name}
          className="size-11 rounded-[15px]"
        />
      }
      name={name}
      caption="Panel HR"
    />
  );
}

async function Menu() {
  return <AdminNav pending={await pendingCounts(await requireHr())} />;
}

async function Account() {
  const user = await requireHr();
  const employee = await findEmployee(user, user.employeeId);
  const name = employee?.name ?? "HR";
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <PersonAvatar name={name} picture={employee?.picture} />
      <p className="min-w-0">
        <b className="block truncate text-sm" title={name}>
          {name}
        </b>
        <span className="block truncate text-[13px] text-muted">
          {employee?.position}
        </span>
      </p>
    </div>
  );
}
