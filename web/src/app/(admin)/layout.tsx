import { logoutAction } from "@/app/login/actions";
import { AdminNav } from "@/components/layout/admin-nav";
import { AppShell } from "@/components/layout/app-shell";
import { LogoutButton } from "@/components/layout/logout-button";
import { findEmployee } from "@/lib/server/admin/employees";
import { pendingCounts } from "@/lib/server/admin/review";
import { requireHr } from "@/lib/server/admin/session";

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
  const employee = await findEmployee(user, user.employeeId);
  return (
    <div className="min-w-0">
      <p className="truncate text-sm font-bold">{employee?.name}</p>
      <p className="truncate text-[13px] text-[#c6d4ef]">
        HR {employee?.companyCode}
      </p>
    </div>
  );
}
