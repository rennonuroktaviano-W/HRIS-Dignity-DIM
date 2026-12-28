import Image from "next/image";
import { Suspense } from "react";
import { AdminNav } from "@/components/layout/admin-nav";
import { LogoutButton } from "@/components/layout/logout-button";
import { BrandArc } from "@/components/ui/brand-arc";
import { findEmployee } from "@/lib/server/admin/employees";
import { pendingCounts } from "@/lib/server/admin/review";
import { requireHr } from "@/lib/server/admin/session";

export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex flex-1 flex-col bg-canvas lg:flex-row">
      <aside className="relative flex shrink-0 flex-col gap-4 overflow-hidden bg-brand-navy p-4 lg:sticky lg:top-0 lg:h-dvh lg:w-62 lg:gap-7 lg:py-6">
        <BrandArc className="-bottom-28 -left-10 hidden w-[330px] max-w-none opacity-50 lg:block" />
        <div className="relative flex items-center justify-between gap-3">
          <div className="rounded-[18px] bg-white px-4 py-3 lg:w-full">
            <Image
              src="/images/logo.png"
              alt="Dignity HRIS"
              width={784}
              height={227}
              priority
              className="h-auto w-28 lg:w-34"
            />
          </div>
          <div className="lg:hidden">
            <LogoutButton />
          </div>
        </div>
        <Suspense fallback={<div className="h-14 lg:h-51" />}>
          <Menu />
        </Suspense>
        <div className="relative mt-auto hidden items-center justify-between gap-2 rounded-[18px] bg-brand-navy p-3 pl-4 text-white lg:flex">
          <Suspense fallback={<div className="h-10" />}>
            <Account />
          </Suspense>
          <LogoutButton />
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-9">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-6">{children}</div>
      </main>
    </div>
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
