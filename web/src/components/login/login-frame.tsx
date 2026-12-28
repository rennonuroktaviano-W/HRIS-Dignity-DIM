import Image from "next/image";
import type { ReactNode } from "react";
import { BrandArc } from "@/components/ui/brand-arc";
import { IdCard } from "@/components/ui/id-card";

/** Kerangka halaman login: kartu di kiri, isian di kanan. */
export function LoginFrame({
  card,
  title,
  description,
  help,
  isCompact = false,
  children,
}: {
  card: { name: string; code: string };
  title: string;
  description: string;
  help: string;
  /** Rata tengah dan tanpa kartu di HP, supaya tombol PIN muat. */
  isCompact?: boolean;
  children: ReactNode;
}) {
  return (
    <main
      className={`relative grid flex-1 overflow-hidden lg:grid-cols-2 lg:grid-rows-1 ${isCompact ? "" : "grid-rows-[auto_1fr]"}`}
    >
      <BrandArc className="top-24 -left-32 hidden w-[900px] max-w-none blur-xl lg:block" />
      <div
        className={`relative px-6 py-12 lg:p-14 ${isCompact ? "hidden lg:block" : ""}`}
      >
        <div className="relative lg:mt-8">
          <IdCard name={card.name} code={card.code} />
        </div>
        <p className="absolute inset-x-14 bottom-12 hidden text-[46px] leading-[52px] font-bold tracking-tight lg:block">
          Kelola tim dari satu tempat
        </p>
      </div>
      <div
        className={`glass-panel relative grid place-items-center px-5 py-10 sm:px-10 lg:rounded-l-[36px] ${isCompact ? "" : "rounded-t-[36px] lg:rounded-tr-none"}`}
      >
        <div className={`w-full max-w-[380px] animate-rise ${isCompact ? "text-center" : ""}`}>
          <div className="mb-6 inline-block rounded-[18px] bg-white px-4 py-3">
            <Image
              src="/images/logo.png"
              alt="Dignity HRIS"
              width={784}
              height={227}
              priority
              className="h-auto w-44"
            />
          </div>
          <h1 className="text-[32px] leading-10 font-bold tracking-tight">
            {title}
          </h1>
          <p className="mb-6 text-[15px] text-muted">{description}</p>
          {children}
          <p className="mt-6 text-center text-sm text-muted">{help}</p>
        </div>
      </div>
    </main>
  );
}
