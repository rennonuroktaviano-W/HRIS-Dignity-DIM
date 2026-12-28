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
      className={`grid flex-1 lg:grid-cols-2 lg:grid-rows-1 ${isCompact ? "" : "grid-rows-[auto_1fr]"}`}
    >
      <div
        className={`relative overflow-hidden bg-brand px-6 py-12 lg:p-14 ${isCompact ? "hidden lg:block" : ""}`}
      >
        <BrandArc
          light="#1c66d6"
          dark="#083b93"
          className="top-24 -left-32 w-[820px] max-w-none"
        />
        <div className="relative lg:mt-8">
          <IdCard name={card.name} code={card.code} />
        </div>
        <p className="absolute inset-x-14 bottom-12 hidden text-[46px] leading-[52px] font-bold tracking-tight text-white lg:block">
          Kelola tim dari satu tempat
        </p>
      </div>
      <div className="grid place-items-center px-5 py-10 sm:px-10">
        <div className={`w-full max-w-[380px] animate-rise ${isCompact ? "text-center" : ""}`}>
          <Image
            src="/images/logo.png"
            alt="Dignity HRIS"
            width={784}
            height={227}
            priority
            className={`mb-7 h-auto w-52 ${isCompact ? "mx-auto" : ""}`}
          />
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
