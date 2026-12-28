import Image from "next/image";
import { Suspense, type ReactNode } from "react";
import { BrandArc } from "@/components/ui/brand-arc";

/** Kerangka halaman admin: menu di samping, isi di kanan. */
export function AppShell({
  menu,
  account,
  logout,
  children,
}: {
  menu: ReactNode;
  account: ReactNode;
  logout: ReactNode;
  children: ReactNode;
}) {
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
          <div className="lg:hidden">{logout}</div>
        </div>
        <Suspense fallback={<div className="h-14 lg:h-64" />}>{menu}</Suspense>
        <div className="relative mt-auto hidden items-center justify-between gap-2 rounded-[18px] bg-brand-navy p-3 pl-4 text-white lg:flex">
          <Suspense fallback={<div className="h-10" />}>{account}</Suspense>
          {logout}
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:px-10 lg:py-9">
        <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-6">
          {children}
        </div>
      </main>
    </div>
  );
}
