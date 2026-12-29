import Image from "next/image";
import type { ReactNode } from "react";
import { BrandPattern } from "@/components/ui/brand-pattern";

/** Kerangka login HR: pola di kiri, isian di kanan. */
export function LoginFrame({
  title,
  description,
  help,
  version,
  children,
}: {
  title: string;
  description: string;
  help: string;
  version: string;
  children: ReactNode;
}) {
  return (
    <main className="grid flex-1 grid-rows-[auto_1fr] gap-2 bg-canvas p-2 sm:p-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] lg:grid-rows-1">
      <div className="relative flex min-h-44 items-end overflow-hidden rounded-[32px] bg-deep p-4 lg:min-h-[640px] lg:rounded-[36px] lg:p-8">
        <BrandPattern seed={71} columns={10} rows={14} gaps={0.06} />
        <p className="relative max-w-md animate-rise rounded-[28px] bg-highlight px-6 py-5 font-display text-2xl leading-8 font-bold tracking-tight lg:p-8 lg:text-[36px] lg:leading-11">
          Urusan karyawan beres dari satu layar
        </p>
      </div>
      <div className="grid place-items-center px-4 py-8 sm:px-10">
        <div className="w-full max-w-[400px] animate-rise">
          <Image
            src="/images/logo.png"
            alt="Dignity HRIS"
            width={784}
            height={227}
            priority
            className="mb-7 h-auto w-40"
          />
          <h1 className="font-display text-[34px] leading-11 font-bold tracking-tight sm:text-[38px]">
            {title}
          </h1>
          <p className="mt-1 mb-6 text-muted">{description}</p>
          {children}
          <p className="mt-6 text-center text-sm text-muted">{help}</p>
          <p className="mt-2 text-center text-[13px] text-muted">
            Versi {version}
          </p>
        </div>
      </div>
    </main>
  );
}
