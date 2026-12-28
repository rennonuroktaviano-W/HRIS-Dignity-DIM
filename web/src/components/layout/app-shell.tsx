import Image from "next/image";
import { Suspense, ViewTransition, type ReactNode } from "react";
import { Loading } from "@/components/ui/loading";

/** Kerangka panel: menu di samping, isi di lembar putih. */
export function AppShell({
  brand,
  menu,
  account,
  logout,
  isOwner = false,
  children,
}: {
  brand: ReactNode;
  menu: ReactNode;
  account: ReactNode;
  logout: ReactNode;
  /** Panel pemilik memakai bingkai gelap, supaya beda dari panel HR. */
  isOwner?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`flex flex-1 flex-col lg:flex-row ${isOwner ? "bg-deep text-white" : "bg-canvas"}`}
    >
      <aside className="flex shrink-0 flex-col gap-3 px-4 pt-4 lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:gap-6 lg:py-6">
        <div className="flex items-center justify-between gap-3 lg:px-1.5">
          <Suspense fallback={<div className="h-11" />}>{brand}</Suspense>
          <div className="lg:hidden">{logout}</div>
        </div>
        <Suspense fallback={<div className="h-14 lg:h-64" />}>{menu}</Suspense>
        <div
          className={`mt-auto hidden items-center justify-between gap-2 rounded-[22px] p-2.5 lg:flex ${isOwner ? "bg-deep-light pl-4" : "bg-surface"}`}
        >
          <Suspense fallback={<div className="h-11" />}>{account}</Suspense>
          {logout}
        </div>
        {!isOwner && (
          <p className="hidden items-center gap-2 px-1.5 text-[13px] text-muted lg:flex">
            <DignityMark className="size-6" />
            Dignity HRIS
          </p>
        )}
      </aside>
      <main className="flex min-w-0 flex-1 flex-col p-2 sm:p-3 lg:pl-0">
        <ViewTransition
          default="none"
          update={{ open: "page-open", close: "page-close", default: "none" }}
        >
          <div
            data-stage
            className="flex-1 rounded-[28px] bg-surface px-4 py-6 text-content sm:px-7 sm:py-7 lg:rounded-[32px] lg:px-8"
          >
            <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-6">
              {/* Di sini, bukan loading.tsx: halaman lama tetap tampil sampai
                  yang baru siap, jadi perpindahannya satu gerakan utuh. */}
              <Suspense fallback={<Loading />}>{children}</Suspense>
            </div>
          </div>
        </ViewTransition>
      </main>
    </div>
  );
}

/** Huruf D dari logo Dignity, tanpa tulisannya. */
export const DignityMark = ({ className }: { className: string }) => (
  <span className={`block shrink-0 overflow-hidden ${className}`}>
    <Image
      src="/images/logo.png"
      alt=""
      width={784}
      height={227}
      className="h-full w-auto max-w-none"
    />
  </span>
);

/** Nama di puncak menu. */
export function ShellBrand({
  logo,
  name,
  caption,
}: {
  logo: ReactNode;
  name: string;
  caption: string;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {logo}
      <p className="min-w-0">
        <b className="block truncate text-base leading-5" title={name}>
          {name}
        </b>
        <span className="block text-[13px] opacity-75">{caption}</span>
      </p>
    </div>
  );
}
