import { logoutAction } from "@/app/login/actions";
import { CompanyLogo } from "@/components/company/company-logo";
import { AdminNav } from "@/components/layout/admin-nav";
import { AppShell } from "@/components/layout/app-shell";
import { LogoutButton } from "@/components/layout/logout-button";
import { findEmployee } from "@/lib/server/admin/employees";
import { pendingCounts } from "@/lib/server/admin/review";
import { requireHr } from "@/lib/server/admin/session";
import { findCompanyProfile } from "@/lib/server/company";
import { logoUrl } from "@/utils/logo";

export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell
      menu={<Menu />}
      account={<Account />}
      logout={<LogoutButton action={logoutAction} loginPath="/login" />}
    >
      {children}
    </AppShell>
  );
}

async function Menu() {
  return <AdminNav pending={await pendingCounts(await requireHr())} />;
}

async function Account() {
  const user = await requireHr();
  const [employee, company] = await Promise.all([
    findEmployee(user, user.employeeId),
    findCompanyProfile(user.companyId),
  ]);
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <CompanyLogo
        src={logoUrl(company.logoPath)}
        name={company.name}
        className="size-10 rounded-xl"
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-bold">{employee?.name}</p>
        <p title={company.name} className="truncate text-[13px] text-[#c6d4ef]">
          {company.name}
        </p>
      </div>
    </div>
  );
}
